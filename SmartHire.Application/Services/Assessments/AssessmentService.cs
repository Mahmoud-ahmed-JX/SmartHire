// SmartHire.Application/Services/Assessments/AssessmentService.cs
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Assessments;

public class AssessmentService : IAssessmentService
{
    private readonly IUnitOfWork _uow;
    private readonly IMapper _mapper;
    private readonly ICurrentUser _cu;

    public AssessmentService(IUnitOfWork uow, IMapper mapper, ICurrentUser cu)
    {
        _uow = uow;
        _mapper = mapper;
        _cu = cu;
    }

    // -------------------------------------------------------------------------
    // Assessment CRUD
    // -------------------------------------------------------------------------

    public async Task<PagedResult<AssessmentDto>> GetListAsync(int page, int size)
    {
        var q = _uow.Assessments.Query()
            .Where(a => a.CompanyId == _cu.CompanyId)
            .OrderByDescending(a => a.CreatedAt);

        var total = await q.CountAsync();

        var items = await q
            .Include(a => a.Sections.OrderBy(s => s.OrderIndex))
                .ThenInclude(s => s.AssessmentQuestions)
            .Include(a => a.CampaignLinks)
            .Include(a => a.Attempts)
            .Skip((page - 1) * size)
            .Take(size)
            .ToListAsync();

        var dtos = _mapper.Map<List<AssessmentDto>>(items);
        for (int i = 0; i < items.Count; i++)
        {
            dtos[i].TotalQuestions = items[i].Sections.Sum(s => s.AssessmentQuestions.Count);
            dtos[i].LinkedCampaignsCount = items[i].CampaignLinks.Count;
            var completedAttempts = items[i].Attempts
                .Where(a => a.Status == AttemptStatus.Submitted || a.Status == AttemptStatus.AutoSubmitted)
                .ToList();
            dtos[i].AverageScore = completedAttempts.Count > 0
                ? Math.Round(completedAttempts.Average(a => a.Percentage), 1)
                : null;
        }

        return PagedResult<AssessmentDto>.Create(dtos, total, page, size);
    }

    public async Task<AssessmentDto> GetByIdAsync(Guid id)
    {
        var e = await _uow.Assessments.Query()
            .Where(a => a.Id == id && a.CompanyId == _cu.CompanyId)
            .Include(a => a.Sections.OrderBy(s => s.OrderIndex))
                .ThenInclude(s => s.AssessmentQuestions.OrderBy(aq => aq.OrderIndex))
                    .ThenInclude(aq => aq.Question)
                        .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("Assessment", id);

        return _mapper.Map<AssessmentDto>(e);
    }

    public async Task<AssessmentDto> CreateAsync(CreateAssessmentDto dto)
    {
        var e = _mapper.Map<Assessment>(dto);
        e.CompanyId = _cu.CompanyId!.Value;
        e.CreatedByHRId = _cu.HRProfileId!.Value;

        await _uow.Assessments.AddAsync(e);
        await _uow.SaveChangesAsync();

        return _mapper.Map<AssessmentDto>(e);
    }

    public async Task<AssessmentDto> UpdateAsync(Guid id, UpdateAssessmentDto dto)
    {
        var e = await GetOwnedAsync(id);

        // GUARD: only Draft assessments can be edited. A Published
        // assessment is live and may have candidates taking it;
        // an Archived assessment is historical. Both are locked.
        if (e.Status != AssessmentStatus.Draft)
            throw new ConflictException(
                "Only Draft assessments can be edited. " +
                "Published and Archived assessments are locked.");

        e.Name = dto.Name;
        e.Description = dto.Description;
        e.Instructions = dto.Instructions;
        e.DurationMinutes = dto.DurationMinutes;
        e.Difficulty = dto.Difficulty;
        e.IsAdaptive = dto.IsAdaptive;

        await _uow.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(Guid id)
    {
        var e = await GetOwnedAsync(id);

        // GUARD: only Draft assessments can be deleted. Published or
        // Archived assessments are referenced by attempts/results and
        // must be kept for history — use Archive instead.
        if (e.Status != AssessmentStatus.Draft)
            throw new ConflictException(
                "Only Draft assessments can be deleted. " +
                "Use Archive for published assessments.");

        e.IsDeleted = true;
        e.DeletedAt = DateTime.UtcNow;
        await _uow.SaveChangesAsync();
    }

    public async Task<bool> PublishAsync(Guid id)
    {
        var e = await GetOwnedAsync(id);

        if (e.Status != AssessmentStatus.Draft)
            throw new ConflictException("Only Draft assessments can be published.");

        var sections = await _uow.Sections.Query()
            .Where(s => s.AssessmentId == id)
            .Include(s => s.AssessmentQuestions)
                .ThenInclude(aq => aq.Question)
                    .ThenInclude(q => q.Options)
            .ToListAsync();

        var errors = new List<string>();

        if (!sections.Any())
            errors.Add("Assessment must have at least one section.");

        decimal totalWeight = sections.Sum(s => s.WeightPercentage);
        if (Math.Abs(totalWeight - 100m) > 0.01m)
            errors.Add($"Section weights must sum to 100 (currently {totalWeight}).");

        foreach (var s in sections)
        {
            if (s.WeightPercentage <= 0)
                errors.Add($"Section '{s.Name}' has weight {s.WeightPercentage}% — each section weight must be greater than 0.");

            if (!s.AssessmentQuestions.Any())
                errors.Add($"Section '{s.Name}' has no questions.");

            // ── Score points validation ───────────────────────────────────────────
            foreach (var aq in s.AssessmentQuestions)
            {
                var pts = aq.ScorePointsOverride ?? aq.Question.ScorePoints;
                if (pts <= 0)
                {
                    var previewPts = aq.Question.Text[..Math.Min(40, aq.Question.Text.Length)];
                    errors.Add($"Section '{s.Name}': question \"{previewPts}…\" has {pts} score points — each question must score at least 1.");
                }
            }

            // ── SingleChoice validation ───────────────────────────────────────────
            foreach (var aq in s.AssessmentQuestions.Where(aq =>
                aq.Question.Type == QuestionType.SingleChoice))
            {
                var preview = aq.Question.Text[..Math.Min(40, aq.Question.Text.Length)];

                if (aq.Question.Options.Count < 2)
                    errors.Add(
                        $"Section '{s.Name}': SingleChoice question \"{preview}…\" " +
                        "must have at least 2 options.");

                var correctCount = aq.Question.Options.Count(o => o.IsCorrect);
                if (correctCount == 0)
                    errors.Add(
                        $"Section '{s.Name}': SingleChoice question \"{preview}…\" " +
                        "has no correct option.");
                else if (correctCount > 1)
                    errors.Add(
                        $"Section '{s.Name}': SingleChoice question \"{preview}…\" " +
                        $"has {correctCount} correct options — exactly one is required.");
            }

            // ── MultipleChoice validation ─────────────────────────────────────────
            foreach (var aq in s.AssessmentQuestions.Where(aq =>
                aq.Question.Type == QuestionType.MultipleChoice))
            {
                var preview = aq.Question.Text[..Math.Min(40, aq.Question.Text.Length)];

                if (aq.Question.Options.Count < 2)
                    errors.Add(
                        $"Section '{s.Name}': MultipleChoice question \"{preview}…\" " +
                        "must have at least 2 options.");

                if (!aq.Question.Options.Any(o => o.IsCorrect))
                    errors.Add(
                        $"Section '{s.Name}': MultipleChoice question \"{preview}…\" " +
                        "has no correct option.");
            }

            // ── OpenEnded / Scenario / Coding ────────────────────────────────────
            // These are manually graded by HR after submission.
            // No option validation required; they are blocked only in adaptive mode
            // (enforced by the adaptive guard below).
        }

        // ── Adaptive assessment: SingleChoice only ────────────────────────────────
        // Adaptive branching logic selects questions by difficulty and records
        // IsCorrect on individual answers. MultipleChoice and other types do not
        // participate in the adaptive difficulty algorithm in the current version.
        if (e.IsAdaptive)
        {
            foreach (var s in sections)
            foreach (var aq in s.AssessmentQuestions.Where(aq =>
                aq.Question.Type != QuestionType.SingleChoice))
            {
                var preview = aq.Question.Text[..Math.Min(40, aq.Question.Text.Length)];
                errors.Add(
                    $"Adaptive assessment: section '{s.Name}' contains question " +
                    $"\"{preview}…\" of type {aq.Question.Type}. " +
                    "Adaptive assessments may only contain SingleChoice questions " +
                    "in the current version.");
            }
        }

        if (errors.Any())
            throw new AppValidationException(errors);

        e.Status = AssessmentStatus.Published;
        await _uow.SaveChangesAsync();
        return true;
    }

    // Archiving is allowed from any status — gives HR a way to
    // soft-retire an assessment without hard-deleting it.
    public async Task<bool> ArchiveAsync(Guid id)
    {
        var e = await GetOwnedAsync(id);
        e.Status = AssessmentStatus.Archived;

        // Auto-unlink from any campaigns so candidates cannot start an archived assessment
        var links = await _uow.CampaignAssessments.Query(track: true)
            .Where(ca => ca.AssessmentId == id)
            .ToListAsync();
        foreach (var link in links)
            _uow.CampaignAssessments.Remove(link);

        await _uow.SaveChangesAsync();
        return true;
    }

    public async Task<AssessmentDto> DuplicateAsync(Guid id)
    {
        var src = await _uow.Assessments.Query()
            .Where(a => a.Id == id && a.CompanyId == _cu.CompanyId)
            .Include(a => a.Sections.OrderBy(s => s.OrderIndex))
                .ThenInclude(s => s.AssessmentQuestions.OrderBy(aq => aq.OrderIndex))
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("Assessment", id);

        var copy = new Assessment
        {
            CompanyId = _cu.CompanyId!.Value,
            CreatedByHRId = _cu.HRProfileId!.Value,
            Name = src.Name + " (Copy)",
            Description = src.Description,
            Instructions = src.Instructions,
            DurationMinutes = src.DurationMinutes,
            Difficulty = src.Difficulty,
            Status = AssessmentStatus.Draft
        };
        await _uow.Assessments.AddAsync(copy);

        foreach (var sec in src.Sections.OrderBy(s => s.OrderIndex))
        {
            var ns = new AssessmentSection
            {
                AssessmentId = copy.Id,
                Name = sec.Name,
                Type = sec.Type,
                WeightPercentage = sec.WeightPercentage,
                TimeLimitMinutes = sec.TimeLimitMinutes,
                OrderIndex = sec.OrderIndex,
                Difficulty = sec.Difficulty
            };
            await _uow.Sections.AddAsync(ns);

            foreach (var aq in sec.AssessmentQuestions.OrderBy(aq => aq.OrderIndex))
                await _uow.AssessmentQuestions.AddAsync(new AssessmentQuestion
                {
                    AssessmentSectionId = ns.Id,
                    QuestionId = aq.QuestionId,
                    OrderIndex = aq.OrderIndex,
                    ScorePointsOverride = aq.ScorePointsOverride
                });
        }

        await _uow.SaveChangesAsync();
        return await GetByIdAsync(copy.Id);
    }

    // -------------------------------------------------------------------------
    // Sections
    // -------------------------------------------------------------------------

    public async Task<AssessmentSectionDto> AddSectionAsync(
        Guid assessmentId, CreateSectionDto dto)
    {
        var assessment = await GetOwnedAsync(assessmentId);

        // GUARD: structure can only change while Draft
        if (assessment.Status != AssessmentStatus.Draft)
            throw new ConflictException(
                "Sections can only be added while the assessment is Draft.");

        var sec = _mapper.Map<AssessmentSection>(dto);
        sec.AssessmentId = assessmentId;

        await _uow.Sections.AddAsync(sec);
        await _uow.SaveChangesAsync();

        return _mapper.Map<AssessmentSectionDto>(sec);
    }

    public async Task<AssessmentSectionDto> UpdateSectionAsync(
        Guid sectionId, CreateSectionDto dto)
    {
        var sec = await _uow.Sections.Query(track: true)
            .Include(s => s.Assessment)
            .FirstOrDefaultAsync(s => s.Id == sectionId)
            ?? throw new NotFoundException("Section", sectionId);

        // ownership check
        if (sec.Assessment.CompanyId != _cu.CompanyId)
            throw new NotFoundException("Section", sectionId);

        // GUARD: structure can only change while Draft
        if (sec.Assessment.Status != AssessmentStatus.Draft)
            throw new ConflictException(
                "Sections can only be edited while the assessment is Draft.");

        sec.Name = dto.Name;
        sec.Type = dto.Type;
        sec.WeightPercentage = dto.WeightPercentage;
        sec.TimeLimitMinutes = dto.TimeLimitMinutes;
        sec.Difficulty = dto.Difficulty;
        sec.OrderIndex = dto.OrderIndex;

        await _uow.SaveChangesAsync();
        return _mapper.Map<AssessmentSectionDto>(sec);
    }

    public async Task DeleteSectionAsync(Guid sectionId)
    {
        var sec = await _uow.Sections.Query(track: true)
            .Include(s => s.Assessment)
            .FirstOrDefaultAsync(s => s.Id == sectionId)
            ?? throw new NotFoundException("Section", sectionId);

        // ownership check
        if (sec.Assessment.CompanyId != _cu.CompanyId)
            throw new NotFoundException("Section", sectionId);

        // GUARD: structure can only change while Draft
        if (sec.Assessment.Status != AssessmentStatus.Draft)
            throw new ConflictException(
                "Sections can only be deleted while the assessment is Draft.");

        _uow.Sections.Remove(sec);
        await _uow.SaveChangesAsync();
    }

    public async Task ReorderSectionsAsync(Guid assessmentId, List<Guid> orderedIds)
    {
        var assessment = await GetOwnedAsync(assessmentId);

        // GUARD: structure can only change while Draft
        if (assessment.Status != AssessmentStatus.Draft)
            throw new ConflictException(
                "Sections can only be reordered while the assessment is Draft.");

        var sections = await _uow.Sections.Query(track: true)
            .Where(s => s.AssessmentId == assessmentId)
            .ToListAsync();

        for (int i = 0; i < orderedIds.Count; i++)
        {
            var s = sections.FirstOrDefault(x => x.Id == orderedIds[i]);
            if (s is not null)
                s.OrderIndex = i + 1;
        }

        await _uow.SaveChangesAsync();
    }

    // -------------------------------------------------------------------------
    // Linked campaigns
    // -------------------------------------------------------------------------

    public async Task<List<LinkedCampaignSummaryDto>> GetLinkedCampaignsAsync(Guid assessmentId)
    {
        // Verify the assessment belongs to this company
        _ = await _uow.Assessments.Query()
            .Where(a => a.Id == assessmentId && a.CompanyId == _cu.CompanyId)
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("Assessment", assessmentId);

        return await _uow.CampaignAssessments.Query()
            .Where(ca => ca.AssessmentId == assessmentId && ca.Campaign.CompanyId == _cu.CompanyId)
            .OrderByDescending(ca => ca.IsActive)
                .ThenByDescending(ca => ca.StartDateTime)
            .Select(ca => new LinkedCampaignSummaryDto(
                ca.CampaignId,
                ca.Campaign.Title,
                ca.IsActive,
                ca.StartDateTime,
                ca.EndDateTime))
            .ToListAsync();
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private async Task<Assessment> GetOwnedAsync(Guid id)
    {
        return await _uow.Assessments.Query(track: true)
            .FirstOrDefaultAsync(a => a.Id == id &&
                                      a.CompanyId == _cu.CompanyId)
            ?? throw new NotFoundException("Assessment", id);
    }
}

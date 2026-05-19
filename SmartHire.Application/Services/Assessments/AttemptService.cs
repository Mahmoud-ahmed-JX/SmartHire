// SmartHire.Application/Services/Assessments/AttemptService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Application.Dtos.Attempts;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Assessments;

public class AttemptService : IAttemptService
{
    private readonly IUnitOfWork _uow;
    private readonly ICurrentUser _cu;
    private readonly IScoringService _scoring;

    public AttemptService(
        IUnitOfWork uow,
        ICurrentUser cu,
        IScoringService scoring)
    {
        _uow = uow;
        _cu = cu;
        _scoring = scoring;
    }

    // -------------------------------------------------------------------------
    // 1. GetAvailableAsync
    // Returns published assessments linked to campaigns the candidate
    // has applied to and that are currently within their active window.
    // -------------------------------------------------------------------------
    public async Task<List<AssessmentDto>> GetAvailableAsync(Guid candidateId)
    {
        // Get all campaign IDs the candidate has applied to
        var campaignIds = await _uow.Applications.Query()
            .Where(a => a.CandidateProfileId == candidateId)
            .Select(a => a.CampaignId)
            .ToListAsync();

        var now = DateTime.UtcNow;

        // Find active campaign-assessment links for those campaigns
        var assessments = await _uow.CampaignAssessments.Query()
            .Where(ca =>
                campaignIds.Contains(ca.CampaignId) &&
                ca.IsActive &&
                ca.StartDateTime <= now &&
                ca.EndDateTime >= now)
            .Include(ca => ca.Assessment)
                .ThenInclude(a => a.Sections)
            .Select(ca => ca.Assessment)
            .Where(a => a.Status == AssessmentStatus.Published)
            .Distinct()
            .ToListAsync();

        return assessments.Select(a => new AssessmentDto
        {
            Id = a.Id,
            Name = a.Name,
            Description = a.Description,
            DurationMinutes = a.DurationMinutes,
            Difficulty = a.Difficulty,
            Status = a.Status,
            IsReusable = a.IsReusable,
            CreatedAt = a.CreatedAt,
            Sections = new List<AssessmentSectionDto>()
        }).ToList();
    }

    // -------------------------------------------------------------------------
    // 2. StartAsync
    // Validates all preconditions then creates an AssessmentAttempt.
    // -------------------------------------------------------------------------
    public async Task<AttemptStateDto> StartAsync(Guid assessmentId, Guid? campaignId)
    {
        var candidateId = _cu.CandidateProfileId!.Value;

        // Load the assessment with full question graph
        var assessment = await _uow.Assessments.Query()
            .Include(a => a.Sections)
                .ThenInclude(s => s.AssessmentQuestions)
                    .ThenInclude(aq => aq.Question)
                        .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(a =>
                a.Id == assessmentId &&
                a.Status == AssessmentStatus.Published)
            ?? throw new NotFoundException("Assessment not found or not published.");

        CampaignAssessment? ca = null;
        AntiCheatConfig? config = null;
        JobApplication? application = null;

        if (campaignId.HasValue)
        {
            // Verify the campaign-assessment link is active
            ca = await _uow.CampaignAssessments.Query()
                .FirstOrDefaultAsync(x =>
                    x.CampaignId == campaignId &&
                    x.AssessmentId == assessmentId &&
                    x.IsActive)
                ?? throw new NotFoundException("Assessment link not found or inactive.");

            // Verify the time window is open
            var now = DateTime.UtcNow;
            if (now < ca.StartDateTime || now > ca.EndDateTime)
                throw new ConflictException("Assessment window is not currently open.");

            // Verify attempts not exceeded
            var attemptCount = await _uow.Attempts.Query()
                .CountAsync(a =>
                    a.CandidateProfileId == candidateId &&
                    a.AssessmentId == assessmentId &&
                    a.CampaignId == campaignId);

            if (attemptCount >= ca.AttemptsAllowed)
                throw new ConflictException("Maximum attempts reached.");

            // Verify candidate has an application for this campaign
            application = await _uow.Applications.Query()
                .FirstOrDefaultAsync(a =>
                    a.CampaignId == campaignId &&
                    a.CandidateProfileId == candidateId)
                ?? throw new ForbiddenException(
                    "No application found for this campaign.");

            // Load anti-cheat config if one exists
            config = await _uow.AntiCheatConfigs.Query()
                .FirstOrDefaultAsync(c =>
                    c.CampaignId == campaignId ||
                    c.AssessmentId == assessmentId);
        }

        // Build question list — respects section and question order
        var questions = assessment.Sections
            .OrderBy(s => s.OrderIndex)
            .SelectMany(s => s.AssessmentQuestions
                .OrderBy(aq => aq.OrderIndex)
                .Select(aq => aq.Question))
            .ToList();

        if (config?.RandomizeQuestions == true)
            questions = questions.OrderBy(_ => Guid.NewGuid()).ToList();

        // Create the attempt
        var attempt = new AssessmentAttempt
        {
            AssessmentId = assessmentId,
            CampaignId = campaignId,
            CandidateProfileId = candidateId,

            // FIX: JobApplicationId must be set so ScoringService can
            // apply thresholds and ranking for real campaign attempts
            JobApplicationId = application?.Id,

            Mode = campaignId.HasValue ? AttemptMode.Real : AttemptMode.Practice,
            Status = AttemptStatus.InProgress,
            StartedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddMinutes(assessment.DurationMinutes)
        };

        await _uow.Attempts.AddAsync(attempt);
        await _uow.SaveChangesAsync();

        return BuildStateDto(attempt, questions, config);
    }

    // -------------------------------------------------------------------------
    // 3. GetStateAsync
    // Returns the current state of an in-progress attempt so the
    // frontend can resume after a page refresh.
    // -------------------------------------------------------------------------
    public async Task<AttemptStateDto> GetStateAsync(Guid attemptId)
    {
        // Load attempt — candidate can only see their own
        var attempt = await _uow.Attempts.Query()
            .FirstOrDefaultAsync(a =>
                a.Id == attemptId &&
                a.CandidateProfileId == _cu.CandidateProfileId)
            ?? throw new NotFoundException("Attempt", attemptId);

        if (attempt.Status != AttemptStatus.InProgress)
            throw new ConflictException("Attempt is no longer active.");

        // Reload the full question graph
        var assessment = await _uow.Assessments.Query()
            .Include(a => a.Sections)
                .ThenInclude(s => s.AssessmentQuestions)
                    .ThenInclude(aq => aq.Question)
                        .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(a => a.Id == attempt.AssessmentId)
            ?? throw new NotFoundException("Assessment", attempt.AssessmentId);

        // Load anti-cheat config to respect randomization settings
        AntiCheatConfig? config = null;
        if (attempt.CampaignId.HasValue)
            config = await _uow.AntiCheatConfigs.Query()
                .FirstOrDefaultAsync(c =>
                    c.CampaignId == attempt.CampaignId ||
                    c.AssessmentId == attempt.AssessmentId);

        var questions = assessment.Sections
            .OrderBy(s => s.OrderIndex)
            .SelectMany(s => s.AssessmentQuestions
                .OrderBy(aq => aq.OrderIndex)
                .Select(aq => aq.Question))
            .ToList();

        return BuildStateDto(attempt, questions, config);
    }

    // -------------------------------------------------------------------------
    // 4. SaveAnswerAsync
    // Creates or updates the candidate's answer for one question.
    // -------------------------------------------------------------------------
    // SmartHire.Application/Services/Assessments/AttemptService.cs
    // Replace only the SaveAnswerAsync method — everything else stays the same

    public async Task SaveAnswerAsync(Guid attemptId, SaveAnswerDto dto)
    {
        var attempt = await GetActiveAttemptAsync(attemptId);

        // Reject if expired — force AutoSubmit
        if (DateTime.UtcNow > attempt.ExpiresAt)
        {
            await AutoSubmitAsync(attemptId);
            throw new ConflictException("Attempt has expired and was auto-submitted.");
        }

        // 1. Verify the question is actually part of this attempt's assessment
        //    Prevents candidates from submitting answers for questions outside their exam
        var questionInAttempt = await _uow.AssessmentQuestions.Query()
            .AnyAsync(aq =>
                aq.QuestionId == dto.QuestionId &&
                aq.Section.AssessmentId == attempt.AssessmentId);

        if (!questionInAttempt)
            throw new AppValidationException(
                "This question is not part of your assessment.");

        // 2. Verify the selected option belongs to the question being answered
        //    Prevents candidates from submitting an option from a different question
        if (dto.SelectedOptionId.HasValue)
        {
            var optionBelongsToQuestion = await _uow.QuestionOptions.Query()
                .AnyAsync(o =>
                    o.Id == dto.SelectedOptionId &&
                    o.QuestionId == dto.QuestionId);

            if (!optionBelongsToQuestion)
                throw new AppValidationException(
                    "The selected option does not belong to this question.");
        }

        // 3. Save or update the answer
        var existing = await _uow.Answers.Query(track: true)
            .FirstOrDefaultAsync(a =>
                a.AttemptId == attemptId &&
                a.QuestionId == dto.QuestionId);

        if (existing is null)
        {
            await _uow.Answers.AddAsync(new AssessmentAnswer
            {
                AttemptId = attemptId,
                QuestionId = dto.QuestionId,
                SelectedOptionId = dto.SelectedOptionId,
                TextAnswer = dto.TextAnswer,
                TimeSpentSeconds = dto.TimeSpentSeconds,
                AnsweredAt = DateTime.UtcNow
            });
        }
        else
        {
            existing.SelectedOptionId = dto.SelectedOptionId;
            existing.TextAnswer = dto.TextAnswer;
            existing.TimeSpentSeconds += dto.TimeSpentSeconds;
            existing.AnswerChangeCount++;
            existing.AnsweredAt = DateTime.UtcNow;
        }

        await _uow.SaveChangesAsync();
    }

    // -------------------------------------------------------------------------
    // 5. SubmitAsync
    // Marks the attempt as submitted and triggers the scoring pipeline.
    // -------------------------------------------------------------------------
    public async Task<AssessmentResultDto> SubmitAsync(Guid attemptId)
    {
        var attempt = await GetActiveAttemptAsync(attemptId);

        attempt.Status = DateTime.UtcNow > attempt.ExpiresAt
            ? AttemptStatus.AutoSubmitted
            : AttemptStatus.Submitted;
        attempt.SubmittedAt = DateTime.UtcNow;

        await _uow.SaveChangesAsync();

        return await _scoring.ScoreAttemptAsync(attempt);
    }

    // -------------------------------------------------------------------------
    // 6. GetResultAsync
    // Returns the stored result after the attempt has been scored.
    // -------------------------------------------------------------------------
    public async Task<AssessmentResultDto> GetResultAsync(
        Guid attemptId, Guid candidateId)
    {
        // Load attempt — verify it belongs to this candidate
        var attempt = await _uow.Attempts.Query()
            .FirstOrDefaultAsync(a =>
                a.Id == attemptId &&
                a.CandidateProfileId == candidateId)
            ?? throw new NotFoundException("Attempt", attemptId);

        if (attempt.Status == AttemptStatus.InProgress)
            throw new ConflictException("Attempt has not been submitted yet.");

        // Load the stored result
        var result = await _uow.Results.Query()
            .FirstOrDefaultAsync(r => r.AttemptId == attemptId)
            ?? throw new NotFoundException("Result not found for this attempt.");

        // Load section results with their section names and types
        var sectionResults = await _uow.SectionResults.Query()
            .Where(sr => sr.AttemptId == attemptId)
            .Include(sr => sr.Section)
            .ToListAsync();

        return new AssessmentResultDto
        {
            AttemptId = attempt.Id,
            OverallScore = result.OverallScore,
            TechnicalScore = result.TechnicalScore,
            SoftSkillsScore = result.SoftSkillsScore,
            Percentage = attempt.Percentage,
            PassedThreshold = result.PassedThreshold,
            IntegrityStatus = attempt.IntegrityStatus,
            RecommendationStatus = result.RecommendationStatus,
            SectionResults = sectionResults.Select(sr => new SectionResultDto
            {
                SectionName = sr.Section.Name,
                Type = sr.Section.Type,
                Score = sr.Score,
                MaxScore = sr.MaxScore,
                Percentage = sr.Percentage
            }).ToList()
        };
    }

    // -------------------------------------------------------------------------
    // Not needed in Sprint 5 — implemented in later sprints
    // -------------------------------------------------------------------------

    public Task<List<AssessmentDto>> GetPracticeListAsync()
        => throw new NotImplementedException("Implemented in Sprint 7 (Practice mode).");

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    // Auto-submits an attempt that has expired when the candidate tries to save
    private async Task AutoSubmitAsync(Guid attemptId)
    {
        var attempt = await _uow.Attempts.Query(track: true)
            .FirstOrDefaultAsync(a => a.Id == attemptId);

        if (attempt is null || attempt.Status != AttemptStatus.InProgress)
            return;

        attempt.Status = AttemptStatus.AutoSubmitted;
        attempt.SubmittedAt = DateTime.UtcNow;

        await _uow.SaveChangesAsync();
        await _scoring.ScoreAttemptAsync(attempt);
    }

    // Loads the attempt and verifies it belongs to the current candidate and is active
    private async Task<AssessmentAttempt> GetActiveAttemptAsync(Guid id)
    {
        var attempt = await _uow.Attempts.Query(track: true)
            .FirstOrDefaultAsync(a =>
                a.Id == id &&
                a.CandidateProfileId == _cu.CandidateProfileId)
            ?? throw new NotFoundException("Attempt", id);

        if (attempt.Status != AttemptStatus.InProgress)
            throw new ConflictException("Attempt is no longer active.");

        return attempt;
    }

    /// <summary>
    /// Builds the AttemptStateDto from an attempt and its question list.
    /// FIX: uses object initializer syntax because DTOs are classes,
    /// not records — positional constructor syntax does not apply.
    /// </summary>
    private static AttemptStateDto BuildStateDto(
        AssessmentAttempt attempt,
        List<Question> questions,
        AntiCheatConfig? config)
    {
        var qDtos = questions.Select((q, i) => new QuestionForAttemptDto
        {
            QuestionId = q.Id,
            Text = q.Text,
            Type = q.Type,
            CodeSnippet = q.CodeSnippet,
            ImageUrl = q.ImageUrl,
            OrderIndex = i,
            ScorePoints = q.ScorePoints,
            Options = (config?.RandomizeAnswers == true
                    ? q.Options.OrderBy(_ => Guid.NewGuid())
                    : q.Options.OrderBy(o => o.OrderIndex))
                .Select(o => new OptionForAttemptDto
                {
                    Id = o.Id,
                    Text = o.Text,
                    OrderIndex = o.OrderIndex
                    // IsCorrect intentionally excluded — never send
                    // the answer key to the candidate during an attempt
                })
                .ToList()
        }).ToList();

        return new AttemptStateDto
        {
            AttemptId = attempt.Id,
            Status = attempt.Status,
            StartedAt = attempt.StartedAt,
            ExpiresAt = attempt.ExpiresAt,
            SecondsRemaining = Math.Max(
                0, (int)(attempt.ExpiresAt - DateTime.UtcNow).TotalSeconds),
            CurrentQuestionIndex = 0,
            Questions = qDtos
        };
    }
}
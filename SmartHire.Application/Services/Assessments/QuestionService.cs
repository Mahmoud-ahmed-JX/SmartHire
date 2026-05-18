// SmartHire.Application/Services/Assessments/QuestionService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Assessments;

public class QuestionService : IQuestionService
{
    private readonly IUnitOfWork _uow;
    private readonly ICurrentUser _cu;

    public QuestionService(IUnitOfWork uow, ICurrentUser cu)
    {
        _uow = uow;
        _cu = cu;
    }

    public async Task<QuestionDto> GetInSectionAsync(Guid sectionId, Guid questionId)
    {
        var link = await GetOwnedQuestionLinkAsync(sectionId, questionId, track: false);
        return ToDto(link.Question);
    }

    public async Task<QuestionDto> AddToSectionAsync(Guid sectionId, CreateQuestionDto dto)
    {
        var section = await GetOwnedSectionAsync(sectionId, track: false);

        if (section.Assessment.Status != AssessmentStatus.Draft)
            throw new ConflictException("Questions can only be added while assessment is Draft.");

        ValidateQuestion(dto);

        var question = new Question
        {
            CompanyId = _cu.CompanyId!.Value,
            CreatedByHRId = _cu.HRProfileId!.Value,
            Text = dto.Text,
            Type = dto.Type,
            Category = dto.Category,
            Topic = dto.Topic,
            Difficulty = dto.Difficulty,
            ScorePoints = dto.ScorePoints,
            CodeSnippet = dto.CodeSnippet,
            ImageUrl = dto.ImageUrl,
            Explanation = dto.Explanation,
            IsArchived = false,
            IsDeleted = false
        };

        foreach (var optionDto in dto.Options.OrderBy(o => o.OrderIndex))
        {
            question.Options.Add(new QuestionOption
            {
                Text = optionDto.Text,
                IsCorrect = optionDto.IsCorrect,
                OrderIndex = optionDto.OrderIndex
            });
        }

        await _uow.Questions.AddAsync(question);

        var nextOrder = await _uow.AssessmentQuestions.Query()
            .CountAsync(aq => aq.AssessmentSectionId == sectionId);

        await _uow.AssessmentQuestions.AddAsync(new AssessmentQuestion
        {
            AssessmentSectionId = sectionId,
            QuestionId = question.Id,
            OrderIndex = nextOrder + 1
        });

        await _uow.SaveChangesAsync();

        return ToDto(question);
    }

    public async Task<QuestionDto> UpdateInSectionAsync(
        Guid sectionId, Guid questionId, CreateQuestionDto dto)
    {
        // 1. Ownership: section belongs to this company
        var sectionBelongsToCompany = await _uow.Sections.Query()
            .AnyAsync(s => s.Id == sectionId &&
                           s.Assessment.CompanyId == _cu.CompanyId);

        if (!sectionBelongsToCompany)
            throw new NotFoundException("AssessmentSection", sectionId);

        // 2. The question is actually linked to this section
        var exists = await _uow.AssessmentQuestions.Query()
            .AnyAsync(x => x.AssessmentSectionId == sectionId &&
                           x.QuestionId == questionId);

        if (!exists)
            throw new NotFoundException("Question in section", questionId);

        // 3. Validate the incoming DTO
        ValidateQuestion(dto);

        // 4. Update the question's scalar fields directly in SQL.
        //    ExecuteUpdateAsync bypasses the change tracker entirely,
        //    so there is no concurrency-token / 0-rows conflict and the
        //    entity is never loaded into the tracker.
        await _uow.Questions.Query()
            .Where(q => q.Id == questionId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(q => q.Text, dto.Text)
                .SetProperty(q => q.Type, dto.Type)
                .SetProperty(q => q.Category, dto.Category)
                .SetProperty(q => q.Topic, dto.Topic)
                .SetProperty(q => q.Difficulty, dto.Difficulty)
                .SetProperty(q => q.ScorePoints, dto.ScorePoints)
                .SetProperty(q => q.CodeSnippet, dto.CodeSnippet)
                .SetProperty(q => q.ImageUrl, dto.ImageUrl)
                .SetProperty(q => q.Explanation, dto.Explanation)
                .SetProperty(q => q.UpdatedAt, DateTime.UtcNow)
                .SetProperty(q => q.UpdatedBy, _cu.UserId));

        // 5. Delete old options directly in SQL. IgnoreQueryFilters so
        //    the soft-delete filter on Question does not interfere.
        await _uow.QuestionOptions.Query()
            .IgnoreQueryFilters()
            .Where(o => o.QuestionId == questionId)
            .ExecuteDeleteAsync();

        // 6. Insert the new options.
        //
        //    THE FIX: add each new option through the repository's
        //    AddAsync, NOT through question.Options.Add(...).
        //
        //    BaseEntity sets Id = Guid.NewGuid() in its initializer, so
        //    a new QuestionOption already has a non-empty Id. When such
        //    an entity was reached via a navigation collection, EF's
        //    state detection treated it as Modified and generated
        //    UPDATE ... WHERE Id = <new guid> which matched 0 rows ->
        //    DbUpdateConcurrencyException.
        //
        //    AddAsync explicitly puts the entity in the Added state, so
        //    EF generates an INSERT. This is the real root cause and fix.
        foreach (var (opt, i) in dto.Options.Select((opt, i) => (opt, i)))
        {
            var newOption = new QuestionOption
            {
                Id = Guid.NewGuid(),
                QuestionId = questionId,
                Text = opt.Text,
                IsCorrect = opt.IsCorrect,
                OrderIndex = i + 1
            };

            await _uow.QuestionOptions.AddAsync(newOption);
        }

        // 7. Only Added entities go through SaveChanges now — no tracked
        //    Question, no tracked old options. Cannot raise a 0-rows
        //    concurrency exception.
        await _uow.SaveChangesAsync();

        // 8. Reload and return
        var updated = await _uow.Questions.Query()
            .IgnoreQueryFilters()
            .Include(q => q.Options)
            .FirstAsync(q => q.Id == questionId);

        return ToDto(updated);
    }

    public async Task RemoveFromSectionAsync(Guid sectionId, Guid questionId)
    {
        var link = await GetOwnedQuestionLinkAsync(sectionId, questionId, track: true);

        if (link.Section.Assessment.Status != AssessmentStatus.Draft)
            throw new ConflictException("Questions can only be removed while assessment is Draft.");

        // Only remove the AssessmentQuestion LINK row. The Question
        // itself may be linked to other sections or assessments.
        _uow.AssessmentQuestions.Remove(link);

        await _uow.SaveChangesAsync();
    }

    public async Task ReorderInSectionAsync(Guid sectionId, List<Guid> orderedQuestionIds)
    {
        var section = await GetOwnedSectionAsync(sectionId, track: false);

        if (section.Assessment.Status != AssessmentStatus.Draft)
            throw new ConflictException("Questions can only be reordered while assessment is Draft.");

        var links = await _uow.AssessmentQuestions.Query(track: true)
            .Where(aq => aq.AssessmentSectionId == sectionId)
            .ToListAsync();

        if (links.Count != orderedQuestionIds.Count ||
            links.Any(l => !orderedQuestionIds.Contains(l.QuestionId)))
        {
            throw new AppValidationException(
                "Ordered question IDs must match the section questions.");
        }

        for (var i = 0; i < orderedQuestionIds.Count; i++)
        {
            var link = links.First(l => l.QuestionId == orderedQuestionIds[i]);
            link.OrderIndex = i + 1;
        }

        await _uow.SaveChangesAsync();
    }

    // -------------------------------------------------------------------------
    // Helper methods
    // -------------------------------------------------------------------------

    private async Task<AssessmentSection> GetOwnedSectionAsync(Guid sectionId, bool track)
    {
        return await _uow.Sections.Query(track)
            .Include(s => s.Assessment)
            .FirstOrDefaultAsync(s =>
                s.Id == sectionId &&
                s.Assessment.CompanyId == _cu.CompanyId)
            ?? throw new NotFoundException("AssessmentSection", sectionId);
    }

    private async Task<AssessmentQuestion> GetOwnedQuestionLinkAsync(
        Guid sectionId,
        Guid questionId,
        bool track)
    {
        return await _uow.AssessmentQuestions.Query(track)
            .Include(aq => aq.Section)
                .ThenInclude(s => s.Assessment)
            .Include(aq => aq.Question)
                .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(aq =>
                aq.AssessmentSectionId == sectionId &&
                aq.QuestionId == questionId &&
                aq.Section.Assessment.CompanyId == _cu.CompanyId)
            ?? throw new NotFoundException("Question in section was not found.");
    }

    private static void ValidateQuestion(CreateQuestionDto dto)
    {
        var errors = new List<string>();

        if (string.IsNullOrWhiteSpace(dto.Text))
            errors.Add("Question text is required.");

        if (dto.ScorePoints <= 0)
            errors.Add("ScorePoints must be greater than 0.");

        var needsOptions =
            dto.Type == QuestionType.SingleChoice ||
            dto.Type == QuestionType.MultipleChoice;

        if (needsOptions)
        {
            if (dto.Options is null || !dto.Options.Any())
            {
                errors.Add("SingleChoice and MultipleChoice questions must have options.");
            }
            else
            {
                if (dto.Options.Count < 2)
                    errors.Add("Choice questions must have at least 2 options.");

                if (dto.Options.Any(o => string.IsNullOrWhiteSpace(o.Text)))
                    errors.Add("Option text is required.");

                if (!dto.Options.Any(o => o.IsCorrect))
                    errors.Add("At least one correct option is required.");
            }
        }

        if (dto.Type == QuestionType.SingleChoice &&
            dto.Options?.Count(o => o.IsCorrect) > 1)
        {
            errors.Add("SingleChoice questions can only have one correct option.");
        }

        if (errors.Any())
            throw new AppValidationException(errors);
    }

    private static QuestionDto ToDto(Question question)
    {
        return new QuestionDto
        {
            Id = question.Id,
            Text = question.Text,
            Type = question.Type,
            Category = question.Category,
            Topic = question.Topic,
            Difficulty = question.Difficulty,
            ScorePoints = question.ScorePoints,
            CodeSnippet = question.CodeSnippet,
            ImageUrl = question.ImageUrl,
            IsArchived = question.IsArchived,
            Options = question.Options
                .OrderBy(o => o.OrderIndex)
                .Select(o => new QuestionOptionDto
                {
                    Id = o.Id,
                    Text = o.Text,
                    IsCorrect = o.IsCorrect,
                    OrderIndex = o.OrderIndex
                })
                .ToList()
        };
    }
}
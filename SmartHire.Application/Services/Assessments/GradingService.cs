// SmartHire.Application/Services/Assessments/GradingService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Attempts;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Assessments;

public class GradingService : IGradingService
{
    private readonly IUnitOfWork _uow;
    private readonly IScoringService _scoring;

    public GradingService(IUnitOfWork uow, IScoringService scoring)
        => (_uow, _scoring) = (uow, scoring);

    // ─────────────────────────────────────────────────────────────────────────
    // GetPendingAttemptsAsync
    // ─────────────────────────────────────────────────────────────────────────
    public async Task<List<PendingGradingAttemptDto>> GetPendingAttemptsAsync(Guid companyId)
    {
        return await _uow.Attempts.Query()
            .Where(a =>
                a.HasPendingManualGrading &&
                a.CampaignId.HasValue &&
                a.Assessment.CompanyId == companyId)
            .OrderBy(a => a.SubmittedAt)
            .Select(a => new PendingGradingAttemptDto
            {
                AttemptId = a.Id,
                CandidateName = a.CandidateProfile.FirstName + " " + a.CandidateProfile.LastName,
                CandidateEmail = a.CandidateProfile.User.Email!,
                AssessmentName = a.Assessment.Name,
                CampaignId = a.CampaignId!.Value,
                SubmittedAt = a.SubmittedAt ?? a.StartedAt,
                TotalManualQuestions = a.Answers.Count(ans => ans.IsManualGradingRequired),
                GradedCount = a.Answers.Count(ans => ans.IsManualGradingRequired && ans.IsManuallyGraded),
            })
            .ToListAsync();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GetAnswersForGradingAsync
    // ─────────────────────────────────────────────────────────────────────────
    public async Task<List<AttemptAnswerForGradingDto>> GetAnswersForGradingAsync(
        Guid attemptId, Guid companyId)
    {
        // Verify ownership
        var attempt = await _uow.Attempts.Query()
            .Where(a => a.Id == attemptId && a.Assessment.CompanyId == companyId)
            .FirstOrDefaultAsync()
            ?? throw new ForbiddenException("Access denied or attempt not found.");

        // Load score overrides for this assessment (ScorePointsOverride takes precedence)
        var overrides = await _uow.AssessmentQuestions.Query()
            .Where(aq => aq.Section.AssessmentId == attempt.AssessmentId)
            .Select(aq => new { aq.QuestionId, MaxPts = aq.ScorePointsOverride ?? aq.Question.ScorePoints })
            .ToDictionaryAsync(x => x.QuestionId, x => x.MaxPts);

        // Load all manual-grading-required answers with their question details
        var answers = await _uow.Answers.Query()
            .Where(a => a.AttemptId == attemptId && a.IsManualGradingRequired)
            .Include(a => a.Question)
            .OrderBy(a => a.AnsweredAt)
            .ToListAsync();

        return answers.Select(ans => new AttemptAnswerForGradingDto
        {
            AnswerId = ans.Id,
            QuestionId = ans.QuestionId,
            QuestionText = ans.Question.Text,
            QuestionType = ans.Question.Type.ToString(),
            CodeSnippet = ans.Question.CodeSnippet,
            TextAnswer = ans.TextAnswer,
            MaxScore = overrides.TryGetValue(ans.QuestionId, out var max) ? max : ans.Question.ScorePoints,
            IsManuallyGraded = ans.IsManuallyGraded,
            ManualScore = ans.ManualScore,
            ManualFeedback = ans.ManualFeedback,
            GradedAt = ans.GradedAt,
        }).ToList();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GradeAnswerAsync
    // ─────────────────────────────────────────────────────────────────────────
    public async Task GradeAnswerAsync(
        Guid attemptId, Guid answerId,
        GradeAnswerDto dto,
        Guid hrProfileId, Guid companyId)
    {
        // Verify ownership
        var attempt = await _uow.Attempts.Query()
            .Where(a => a.Id == attemptId && a.Assessment.CompanyId == companyId)
            .FirstOrDefaultAsync()
            ?? throw new ForbiddenException("Access denied or attempt not found.");

        // Load the specific answer (tracked)
        var answer = await _uow.Answers.Query(track: true)
            .FirstOrDefaultAsync(a => a.Id == answerId && a.AttemptId == attemptId)
            ?? throw new NotFoundException("Answer", answerId);

        if (!answer.IsManualGradingRequired)
            throw new AppValidationException(
                "This answer does not require manual grading.");

        // Validate score is within [0, maxPts]
        var maxPts = await _uow.AssessmentQuestions.Query()
            .Where(aq =>
                aq.QuestionId == answer.QuestionId &&
                aq.Section.AssessmentId == attempt.AssessmentId)
            .Select(aq => aq.ScorePointsOverride ?? aq.Question.ScorePoints)
            .FirstOrDefaultAsync();

        if (dto.ManualScore < 0 || dto.ManualScore > maxPts)
            throw new AppValidationException(
                $"Score must be between 0 and {maxPts}.");

        // Apply the grade
        answer.IsManuallyGraded = true;
        answer.ManualScore = dto.ManualScore;
        answer.ManualFeedback = dto.ManualFeedback;
        answer.GradedByHRId = hrProfileId;
        answer.GradedAt = DateTime.UtcNow;

        await _uow.SaveChangesAsync();

        // Check if ALL manual answers for this attempt are now graded
        bool allGraded = !await _uow.Answers.Query()
            .AnyAsync(a =>
                a.AttemptId == attemptId &&
                a.IsManualGradingRequired &&
                !a.IsManuallyGraded);

        if (allGraded)
            await _scoring.FinalizeGradingAsync(attemptId);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // BatchGradeAnswersAsync
    // ─────────────────────────────────────────────────────────────────────────
    public async Task BatchGradeAnswersAsync(
        Guid attemptId,
        BatchGradeAnswersDto dto,
        Guid hrProfileId, Guid companyId)
    {
        // Verify ownership once
        var attempt = await _uow.Attempts.Query()
            .Where(a => a.Id == attemptId && a.Assessment.CompanyId == companyId)
            .FirstOrDefaultAsync()
            ?? throw new ForbiddenException("Access denied or attempt not found.");

        if (dto.Grades == null || dto.Grades.Count == 0)
            throw new AppValidationException("No grades provided.");

        // Load max-score overrides for this assessment
        var overrides = await _uow.AssessmentQuestions.Query()
            .Where(aq => aq.Section.AssessmentId == attempt.AssessmentId)
            .Select(aq => new { aq.QuestionId, MaxPts = aq.ScorePointsOverride ?? aq.Question.ScorePoints })
            .ToDictionaryAsync(x => x.QuestionId, x => x.MaxPts);

        // Load all target answers (tracked) in one query
        var answerIds = dto.Grades.Select(g => g.AnswerId).ToList();
        var answers = await _uow.Answers.Query(track: true)
            .Where(a => a.AttemptId == attemptId && answerIds.Contains(a.Id))
            .ToListAsync();

        var answerMap = answers.ToDictionary(a => a.Id);

        // Validate all items before writing anything
        var validationErrors = new List<string>();
        foreach (var grade in dto.Grades)
        {
            if (!answerMap.TryGetValue(grade.AnswerId, out var ans))
            {
                validationErrors.Add($"Answer {grade.AnswerId} not found in this attempt.");
                continue;
            }
            if (!ans.IsManualGradingRequired)
            {
                validationErrors.Add($"Answer {grade.AnswerId} does not require manual grading.");
                continue;
            }
            var maxPts = overrides.TryGetValue(ans.QuestionId, out var m) ? m : ans.Question?.ScorePoints ?? 0;
            if (grade.ManualScore < 0 || grade.ManualScore > maxPts)
                validationErrors.Add($"Score {grade.ManualScore} for answer {grade.AnswerId} must be between 0 and {maxPts}.");
        }

        if (validationErrors.Count > 0)
            throw new AppValidationException(string.Join(" | ", validationErrors));

        // Apply all grades
        var now = DateTime.UtcNow;
        foreach (var grade in dto.Grades)
        {
            var ans = answerMap[grade.AnswerId];
            ans.IsManuallyGraded = true;
            ans.ManualScore = grade.ManualScore;
            ans.ManualFeedback = grade.ManualFeedback;
            ans.GradedByHRId = hrProfileId;
            ans.GradedAt = now;
        }

        await _uow.SaveChangesAsync();

        // Trigger finalization if all manual answers are now graded
        bool allGraded = !await _uow.Answers.Query()
            .AnyAsync(a =>
                a.AttemptId == attemptId &&
                a.IsManualGradingRequired &&
                !a.IsManuallyGraded);

        if (allGraded)
            await _scoring.FinalizeGradingAsync(attemptId);
    }
}

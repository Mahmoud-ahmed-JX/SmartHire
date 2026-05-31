// SmartHire.Application/Services/Assessments/AttemptService.cs
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Application.Dtos.Attempts;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Enums;
using System.Collections.Concurrent;
using System.Threading;

namespace SmartHire.Application.Services.Assessments;


public class AttemptService : IAttemptService
{
    private readonly IUnitOfWork _uow;
    private readonly ICurrentUser _cu;
    private readonly IScoringService _scoring;
    private readonly IConfiguration _config;

    // Prevents two concurrent StartAsync calls for the same candidate+assessment+campaign
    // from both passing the attempt-count guard. Scoped per (candidateId:assessmentId:campaignId).
    private static readonly ConcurrentDictionary<string, SemaphoreSlim> _startLocks = new();

    public AttemptService(
        IUnitOfWork uow,
        ICurrentUser cu,
        IScoringService scoring,
        IConfiguration config)
    {
        _uow = uow;
        _cu = cu;
        _scoring = scoring;
        _config = config;
    }
    private Guid _platformCompanyId => Guid.Parse(_config["Platform:CompanyId"]!);

    // -------------------------------------------------------------------------
    // 1. GetAvailableAsync
    // -------------------------------------------------------------------------
    public async Task<List<AssessmentDto>> GetAvailableAsync(Guid candidateId)
    {
        var campaignIds = await _uow.Applications.Query()
            .Where(a => a.CandidateProfileId == candidateId)
            .Select(a => a.CampaignId)
            .ToListAsync();

        var now = DateTime.UtcNow;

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
    // -------------------------------------------------------------------------
    public async Task<AttemptStateDto> StartAsync(Guid assessmentId, Guid? campaignId)
    {
        var candidateId = _cu.CandidateProfileId!.Value;

        var assessment = await _uow.Assessments.Query()
            .Include(a => a.Sections)
                .ThenInclude(s => s.AssessmentQuestions)
                    .ThenInclude(aq => aq.Question)
                        .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(a =>
                a.Id == assessmentId &&
                a.Status == AssessmentStatus.Published)
            ?? throw new NotFoundException("Assessment not found or not published.");

        if (!campaignId.HasValue && assessment.CompanyId != _platformCompanyId)
            throw new ForbiddenException("This assessment is not available for practice.");

        CampaignAssessment? ca = null;
        AntiCheatConfig? config = null;
        JobApplication? application = null;

        if (campaignId.HasValue)
        {
            // Rule 1 — campaign-assessment link must be active
            ca = await _uow.CampaignAssessments.Query()
                .FirstOrDefaultAsync(x =>
                    x.CampaignId == campaignId &&
                    x.AssessmentId == assessmentId &&
                    x.IsActive)
                ?? throw new NotFoundException("Assessment link not found or inactive.");

            // Rule 2 — must be within the allowed time window
            var now = DateTime.UtcNow;
            if (now < ca.StartDateTime || now > ca.EndDateTime)
                throw new ConflictException("Assessment window is not currently open.");

            // Rule 4 — candidate must have an application for this campaign
            application = await _uow.Applications.Query()
                .FirstOrDefaultAsync(a =>
                    a.CampaignId == campaignId &&
                    a.CandidateProfileId == candidateId)
                ?? throw new ForbiddenException("No application found for this campaign.");

            // Rule 5 — load anti-cheat config if one exists
            config = await _uow.AntiCheatConfigs.Query()
                .FirstOrDefaultAsync(c =>
                    c.CampaignId == campaignId ||
                    c.AssessmentId == assessmentId);
        }

        // Build question list respecting section and question order
        var questions = assessment.Sections
            .OrderBy(s => s.OrderIndex)
            .SelectMany(s => s.AssessmentQuestions
                .OrderBy(aq => aq.OrderIndex)
                .Select(aq => aq.Question))
            .ToList();

        if (config?.RandomizeQuestions == true)
            questions = questions.OrderBy(_ => Guid.NewGuid()).ToList();

        if (campaignId.HasValue)
        {
            // Rule 3 — attempts allowed check is atomic with attempt creation to prevent
            // two concurrent StartAsync calls from both passing the guard before either saves
            var lockKey = $"{candidateId}:{assessmentId}:{campaignId}";
            var sem = _startLocks.GetOrAdd(lockKey, _ => new SemaphoreSlim(1, 1));
            await sem.WaitAsync();
            try
            {
                var attemptCount = await _uow.Attempts.Query()
                    .CountAsync(a =>
                        a.CandidateProfileId == candidateId &&
                        a.AssessmentId == assessmentId &&
                        a.CampaignId == campaignId &&
                        a.Status != AttemptStatus.Cancelled);

                if (attemptCount >= ca!.AttemptsAllowed)
                    throw new ConflictException(
                        $"Maximum attempts reached. " +
                        $"You have used {attemptCount} of {ca.AttemptsAllowed} allowed attempts.");

                var attempt = new AssessmentAttempt
                {
                    AssessmentId = assessmentId,
                    CampaignId = campaignId,
                    CandidateProfileId = candidateId,
                    JobApplicationId = application?.Id,
                    Mode = AttemptMode.Real,
                    Status = AttemptStatus.InProgress,
                    StartedAt = DateTime.UtcNow,
                    ExpiresAt = DateTime.UtcNow.AddMinutes(assessment.DurationMinutes)
                };

                await _uow.Attempts.AddAsync(attempt);
                await _uow.SaveChangesAsync();
                return BuildStateDto(attempt, questions, config);
            }
            finally
            {
                sem.Release();
            }
        }

        // Practice mode — no per-attempt concurrency limit
        var practiceAttempt = new AssessmentAttempt
        {
            AssessmentId = assessmentId,
            CampaignId = null,
            CandidateProfileId = candidateId,
            JobApplicationId = null,
            Mode = AttemptMode.Practice,
            Status = AttemptStatus.InProgress,
            StartedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddMinutes(assessment.DurationMinutes)
        };

        await _uow.Attempts.AddAsync(practiceAttempt);
        await _uow.SaveChangesAsync();
        return BuildStateDto(practiceAttempt, questions, config);
    }
    // -------------------------------------------------------------------------
    // Adaptive Testing — GetNextQuestionAsync
    // -------------------------------------------------------------------------
    // Logic:
    // 1. Load last answered question and whether it was correct
    // 2. Decide next difficulty:
    //    - First question always → Medium
    //    - Last answer correct  → go Hard
    //    - Last answer wrong    → go Easy
    //    - Fallback             → Medium
    // 3. Find next unanswered question at that difficulty
    // 4. Fallback to any unanswered question if preferred difficulty exhausted
    // 5. Update CurrentQuestionIndex on the attempt
    // 6. Return null if no more questions (attempt complete)
    // -------------------------------------------------------------------------
    public async Task<QuestionForAttemptDto?> GetNextQuestionAsync(Guid attemptId)
    {
        var attempt = await _uow.Attempts.Query(track: true)
            .FirstOrDefaultAsync(a =>
                a.Id == attemptId &&
                a.CandidateProfileId == _cu.CandidateProfileId)
            ?? throw new NotFoundException("Attempt", attemptId);

        if (attempt.Status != AttemptStatus.InProgress)
            throw new ConflictException("Attempt is no longer active.");

        if (DateTime.UtcNow > attempt.ExpiresAt)
        {
            await AutoSubmitAsync(attemptId);
            throw new ConflictException("Attempt has expired and was auto-submitted.");
        }

        // 1. Get all question IDs in this assessment (ordered)
        var allQuestions = await _uow.AssessmentQuestions.Query()
            .Where(aq => aq.Section.AssessmentId == attempt.AssessmentId)
            .Include(aq => aq.Question)
            .OrderBy(aq => aq.Section.OrderIndex)
            .ThenBy(aq => aq.OrderIndex)
            .Select(aq => aq.Question)
            .ToListAsync();

        // 2. Get already answered question IDs
        var answeredIds = await _uow.Answers.Query()
            .Where(a => a.AttemptId == attemptId)
            .Select(a => a.QuestionId)
            .ToListAsync();

        // 3. Get unanswered questions
        var unanswered = allQuestions
            .Where(q => !answeredIds.Contains(q.Id))
            .ToList();

        // No more questions — candidate answered everything
        if (!unanswered.Any()) return null;

        // 4. Determine next difficulty based on last answer
        AssessmentDifficulty targetDifficulty;

        if (!answeredIds.Any())
        {
            // First question — always start at Medium
            targetDifficulty = AssessmentDifficulty.Medium;
        }
        else
        {
            // Check if last answer was correct
            var lastAnswer = await _uow.Answers.Query()
                .OrderByDescending(a => a.AnsweredAt)
                .FirstOrDefaultAsync(a => a.AttemptId == attemptId);

            targetDifficulty = lastAnswer?.IsCorrect == true
                ? AssessmentDifficulty.Hard    // correct → harder
                : AssessmentDifficulty.Easy;   // wrong   → easier
        }

        // 5. Find next question at preferred difficulty
        var nextQuestion =
            unanswered.FirstOrDefault(q => q.Difficulty == targetDifficulty)
            // Fallback 1: try Medium if preferred difficulty exhausted
            ?? unanswered.FirstOrDefault(q => q.Difficulty == AssessmentDifficulty.Medium)
            // Fallback 2: any remaining question
            ?? unanswered.First();

        // 6. Update current question index
        attempt.CurrentQuestionIndex = allQuestions.IndexOf(nextQuestion) + 1;
        await _uow.SaveChangesAsync();

        // 7. Load anti-cheat config for answer randomization
        AntiCheatConfig? config = null;
        if (attempt.CampaignId.HasValue)
            config = await _uow.AntiCheatConfigs.Query()
                .FirstOrDefaultAsync(c =>
                    c.CampaignId == attempt.CampaignId ||
                    c.AssessmentId == attempt.AssessmentId);

        // 8. Build and return the DTO (IsCorrect hidden from candidate)
        return new QuestionForAttemptDto
        {
            QuestionId = nextQuestion.Id,
            Text = nextQuestion.Text,
            Type = nextQuestion.Type,
            CodeSnippet = nextQuestion.CodeSnippet,
            ImageUrl = nextQuestion.ImageUrl,
            OrderIndex = attempt.CurrentQuestionIndex,
            ScorePoints = nextQuestion.ScorePoints,
            Options = (config?.RandomizeAnswers == true
                            ? nextQuestion.Options.OrderBy(_ => Guid.NewGuid())
                            : nextQuestion.Options.OrderBy(o => o.OrderIndex))
                .Select(o => new OptionForAttemptDto
                {
                    Id = o.Id,
                    Text = o.Text,
                    OrderIndex = o.OrderIndex
                    // IsCorrect intentionally excluded
                })
                .ToList()
        };
    }

    // -------------------------------------------------------------------------
    // 3. GetStateAsync
    // -------------------------------------------------------------------------
    public async Task<AttemptStateDto> GetStateAsync(Guid attemptId)
    {
        var attempt = await _uow.Attempts.Query()
            .FirstOrDefaultAsync(a =>
                a.Id == attemptId &&
                a.CandidateProfileId == _cu.CandidateProfileId)
            ?? throw new NotFoundException("Attempt", attemptId);

        if (attempt.Status != AttemptStatus.InProgress)
            throw new ConflictException("Attempt is no longer active.");

        var assessment = await _uow.Assessments.Query()
            .Include(a => a.Sections)
                .ThenInclude(s => s.AssessmentQuestions)
                    .ThenInclude(aq => aq.Question)
                        .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(a => a.Id == attempt.AssessmentId)
            ?? throw new NotFoundException("Assessment", attempt.AssessmentId);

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
    // -------------------------------------------------------------------------
    public async Task SaveAnswerAsync(Guid attemptId, SaveAnswerDto dto)
    {
        var attempt = await GetActiveAttemptAsync(attemptId);

        if (DateTime.UtcNow > attempt.ExpiresAt)
        {
            await AutoSubmitAsync(attemptId);
            throw new ConflictException("Attempt has expired and was auto-submitted.");
        }

        var questionInAttempt = await _uow.AssessmentQuestions.Query()
            .AnyAsync(aq =>
                aq.QuestionId == dto.QuestionId &&
                aq.Section.AssessmentId == attempt.AssessmentId);

        if (!questionInAttempt)
            throw new AppValidationException(
                "This question is not part of your assessment.");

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
    // -------------------------------------------------------------------------
    public async Task<AssessmentResultDto> SubmitAsync(
    Guid attemptId, AttemptMode? expectedMode = null)
    {
        var attempt = await GetActiveAttemptAsync(attemptId);

        // If caller specifies an expected mode, enforce it
        if (expectedMode.HasValue && attempt.Mode != expectedMode.Value)
            throw new ForbiddenException(
                attempt.Mode == AttemptMode.Practice
                    ? "Use the practice submit endpoint for practice attempts."
                    : "Use the real submit endpoint for real attempts.");

        attempt.Status = DateTime.UtcNow > attempt.ExpiresAt
            ? AttemptStatus.AutoSubmitted
            : AttemptStatus.Submitted;

        attempt.SubmittedAt = DateTime.UtcNow;

        await _uow.SaveChangesAsync();

        return await _scoring.ScoreAttemptAsync(attempt);
    }

    // -------------------------------------------------------------------------
    // 6. GetResultAsync
    // -------------------------------------------------------------------------
    public async Task<AssessmentResultDto> GetResultAsync(
        Guid attemptId, Guid candidateId)
    {
        var attempt = await _uow.Attempts.Query()
            .FirstOrDefaultAsync(a =>
                a.Id == attemptId &&
                a.CandidateProfileId == candidateId)
            ?? throw new NotFoundException("Attempt", attemptId);

        if (attempt.Status == AttemptStatus.InProgress)
            throw new ConflictException("Attempt has not been submitted yet.");

        var result = await _uow.Results.Query()
            .FirstOrDefaultAsync(r => r.AttemptId == attemptId)
            ?? throw new NotFoundException("Result not found for this attempt.");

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
    // Sprint 7
    // -------------------------------------------------------------------------

    // -------------------------------------------------------------------------
    // Sprint 7A — Practice Mode
    // -------------------------------------------------------------------------
    // This returns all published assessments for the platform company, including their full question details.
    public async Task<List<AssessmentDto>> GetPracticeListAsync()
    {
        var items = await _uow.Assessments.Query()
            .Where(a =>
                a.CompanyId == _platformCompanyId &&
                a.Status == AssessmentStatus.Published)
            .Include(a => a.Sections.OrderBy(s => s.OrderIndex))
                .ThenInclude(s => s.AssessmentQuestions.OrderBy(aq => aq.OrderIndex))
                    .ThenInclude(aq => aq.Question)
                        .ThenInclude(q => q.Options)
            .OrderBy(a => a.Name)
            .ToListAsync();

        return items.Select(a => new AssessmentDto
        {
            Id = a.Id,
            Name = a.Name,
            Description = a.Description,
            DurationMinutes = a.DurationMinutes,
            Difficulty = a.Difficulty,
            Status = a.Status,
            IsReusable = a.IsReusable,
            CreatedAt = a.CreatedAt,
            Sections = a.Sections
                .OrderBy(s => s.OrderIndex)
                .Select(s => new AssessmentSectionDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Type = s.Type,
                    WeightPercentage = s.WeightPercentage,
                    TimeLimitMinutes = s.TimeLimitMinutes,
                    Difficulty = s.Difficulty,
                    OrderIndex = s.OrderIndex,
                    Questions = s.AssessmentQuestions
                        .OrderBy(aq => aq.OrderIndex)
                        .Select(aq => new QuestionDto
                        {
                            Id = aq.Question.Id,
                            Text = aq.Question.Text,
                            Type = aq.Question.Type,
                            Category = aq.Question.Category,
                            Topic = aq.Question.Topic,
                            Difficulty = aq.Question.Difficulty,
                            ScorePoints = aq.Question.ScorePoints,
                            CodeSnippet = aq.Question.CodeSnippet,
                            ImageUrl = aq.Question.ImageUrl,
                            IsArchived = aq.Question.IsArchived,
                            Options = aq.Question.Options
                                .OrderBy(o => o.OrderIndex)
                                .Select(o => new QuestionOptionDto
                                {
                                    Id = o.Id,
                                    Text = o.Text,
                                    IsCorrect = o.IsCorrect,
                                    OrderIndex = o.OrderIndex
                                }).ToList()
                        }).ToList()
                }).ToList()
        }).ToList();
    }
    // This returns a paginated list of the candidate's past practice attempts, including assessment name, score, and timestamps.
    public async Task<PagedResult<PracticeHistoryDto>> GetPracticeHistoryAsync(
        Guid candidateId, int page, int size)
    {
        var query = _uow.Attempts.Query()
            .Where(a =>
                a.CandidateProfileId == candidateId &&
                a.Mode == AttemptMode.Practice)
            .Include(a => a.Assessment)
            .OrderByDescending(a => a.StartedAt);

        var total = await query.CountAsync();

        var items = await query
            .Skip((page - 1) * size)
            .Take(size)
            .Select(a => new PracticeHistoryDto
            {
                AttemptId = a.Id,
                AssessmentId = a.AssessmentId,
                AssessmentName = a.Assessment.Name,
                Status = a.Status,
                Percentage = a.Percentage,
                StartedAt = a.StartedAt,
                SubmittedAt = a.SubmittedAt
            })
            .ToListAsync();

        return PagedResult<PracticeHistoryDto>.Create(items, total, page, size);
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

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
            MaxTabSwitches = config?.MaxTabSwitches ?? 3,
            MaxFocusLosses = config?.MaxFocusLosses ?? 5,
            AutoSubmitOnViolation = config?.AutoSubmitOnViolation ?? false,
            Questions = qDtos
        };
    }
}
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Attempts;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Services.Scoring
{
    public class ScoringService : IScoringService
    {
        private readonly IUnitOfWork _uow;
        private readonly IThresholdService _threshold;
        private readonly IRankingService _ranking;
        private readonly IReadinessService _readiness;
        private readonly INotificationService _notify;
        public ScoringService(IUnitOfWork uow, IThresholdService threshold,
        IRankingService ranking, IReadinessService readiness,
        INotificationService notify)
        => (_uow, _threshold, _ranking, _readiness, _notify)
        = (uow, threshold, ranking, readiness, notify);

        // ─────────────────────────────────────────────────────────────────────────
        // ScoreAttemptAsync — 8-step scoring pipeline (runs inside one transaction)
        // ─────────────────────────────────────────────────────────────────────────
        public async Task<AssessmentResultDto> ScoreAttemptAsync(AssessmentAttempt attempt)
        {
            await _uow.BeginTransactionAsync();
            try
            {
                // Step 1 — Load everything needed
                var sections = await _uow.Sections.Query()
                .Where(s => s.AssessmentId == attempt.AssessmentId)
                .Include(s => s.AssessmentQuestions)
                .ThenInclude(aq => aq.Question).ThenInclude(q => q.Options)
                .OrderBy(s => s.OrderIndex)
                .ToListAsync();
                var answers = await _uow.Answers.Query(track: true)
                .Where(a => a.AttemptId == attempt.Id)
                .ToListAsync();

                // Step 2 — Score each answer
                foreach (var ans in answers)
                {
                    var aq = sections.SelectMany(s => s.AssessmentQuestions)
                    .FirstOrDefault(q => q.QuestionId == ans.QuestionId);
                    if (aq is null) continue;
                    var maxPts = aq.ScorePointsOverride ?? aq.Question.ScorePoints;

                    if (ans.IsManualGradingRequired)
                    {
                        // Manual questions: leave ScoreAwarded = 0 until HR grades.
                        // IsCorrect stays false until finalization.
                        ans.ScoreAwarded = 0;
                        ans.IsCorrect = false;
                    }
                    else
                    {
                        ans.ScoreAwarded = ScoreQuestion(aq.Question, ans, maxPts);
                        ans.IsCorrect = ans.ScoreAwarded > 0;
                    }
                }

                // Step 3 — Section results
                var sectionResults = new List<AssessmentSectionResult>();
                foreach (var section in sections)
                {
                    var secAnswers = answers.Where(a =>
                    section.AssessmentQuestions.Any(aq => aq.QuestionId == a.QuestionId))
                    .ToList();
                    var maxScore = section.AssessmentQuestions.Sum(aq =>
                    aq.ScorePointsOverride ?? aq.Question.ScorePoints);
                    var score = secAnswers.Sum(a => a.ScoreAwarded);
                    var pct = maxScore == 0 ? 0 : 100m * score / maxScore;
                    var sr = new AssessmentSectionResult
                    {
                        AttemptId = attempt.Id,
                        AssessmentSectionId = section.Id,
                        Score = score,
                        MaxScore = maxScore,
                        Percentage = pct
                    };
                    await _uow.SectionResults.AddAsync(sr);
                    sectionResults.Add(sr);
                }

                // Step 4 — Weighted aggregates
                decimal overall = 0, technical = 0, softSkills = 0;
                decimal totalWeight = sections.Sum(s => s.WeightPercentage);
                foreach (var section in sections)
                {
                    var sr = sectionResults.First(r => r.AssessmentSectionId == section.Id);
                    var wt = totalWeight == 0 ? 0 : section.WeightPercentage / totalWeight;
                    overall += sr.Percentage * wt;
                    if (section.Type is SectionType.Technical or SectionType.Coding)
                        technical += sr.Percentage * wt;
                    else if (section.Type is SectionType.SoftSkills or SectionType.Behavioral)
                        softSkills += sr.Percentage * wt;
                }
                attempt.Percentage = Math.Round(overall, 2);
                attempt.TotalScore = answers.Sum(a => a.ScoreAwarded);
                attempt.TechnicalScore = Math.Round(technical, 2);
                attempt.SoftSkillsScore = Math.Round(softSkills, 2);

                // Check for pending manual grading
                bool hasPendingManual = answers.Any(a => a.IsManualGradingRequired);
                attempt.HasPendingManualGrading = hasPendingManual;

                // Step 5 — Persist AssessmentResult
                var result = new AssessmentResult
                {
                    AttemptId = attempt.Id,
                    OverallScore = attempt.Percentage,
                    TechnicalScore = attempt.TechnicalScore,
                    SoftSkillsScore = attempt.SoftSkillsScore,
                    RecommendationStatus = MapToRecommendation(attempt.Percentage),
                    IsFinalized = !hasPendingManual
                };
                await _uow.Results.AddAsync(result);
                await _uow.SaveChangesAsync();

                if (!hasPendingManual)
                {
                    // Step 6 — Threshold (only for real campaign attempts)
                    if (attempt.Mode == AttemptMode.Real && attempt.JobApplicationId.HasValue)
                        await _threshold.ApplyAsync(attempt, result);

                    // Step 8 — Ranking + readiness + skill gaps
                    if (attempt.Mode == AttemptMode.Real && attempt.CampaignId.HasValue)
                        await _ranking.UpsertAsync(attempt, result);

                    await _readiness.RecalculateAsync(attempt.CandidateProfileId, attempt, sectionResults);
                }

                // Notify candidate
                var candidate = await _uow.Candidates.Query()
                .FirstOrDefaultAsync(c => c.Id == attempt.CandidateProfileId);

                if (candidate is not null)
                {
                    var notifMsg = hasPendingManual
                        ? "Your assessment has been submitted. It includes questions that require manual review by HR. You will be notified once grading is complete."
                        : $"Your assessment result is ready. Score: {attempt.Percentage:F1}%";
                    await _notify.CreateAsync(
                        candidate.UserId,
                        hasPendingManual ? "Assessment Submitted — Pending Review" : "Result Ready",
                        notifMsg,
                        NotificationType.AssessmentResultReady,
                        attempt.Id);
                }

                // Notify HR — only for real campaign attempts.
                if (attempt.Mode == AttemptMode.Real && attempt.CampaignId.HasValue)
                {
                    var campaign = await _uow.Campaigns.Query()
                        .FirstOrDefaultAsync(c => c.Id == attempt.CampaignId);

                    if (campaign is not null)
                    {
                        var hrUserIds = await _uow.HRProfiles.Query()
                            .Where(h => h.CompanyId == campaign.CompanyId)
                            .Select(h => h.UserId)
                            .ToListAsync();

                        foreach (var hrUserId in hrUserIds)
                        {
                            if (hasPendingManual)
                                // Manual review needed → grading queue (relatedId = attemptId).
                                await _notify.CreateAsync(
                                    hrUserId,
                                    "Manual Grading Required",
                                    $"An assessment for {campaign.Title} needs manual grading.",
                                    NotificationType.ManualGradingRequired,
                                    attempt.Id);
                            else
                                // Auto-graded → applicants pipeline (relatedId = campaignId).
                                await _notify.CreateAsync(
                                    hrUserId,
                                    "Assessment Submitted",
                                    $"A candidate submitted an assessment for {campaign.Title}.",
                                    NotificationType.AssessmentSubmitted,
                                    campaign.Id);
                        }
                    }
                }

                await _uow.SaveChangesAsync();
                await _uow.CommitTransactionAsync();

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
                    HasPendingManualGrading = hasPendingManual,
                    IsFinalized = !hasPendingManual,
                    SectionResults = sectionResults.Select(sr =>
                    {
                        var section = sections.First(s => s.Id == sr.AssessmentSectionId);
                        return new SectionResultDto
                        {
                            SectionName = section.Name,
                            Type = section.Type,
                            Score = sr.Score,
                            MaxScore = sr.MaxScore,
                            Percentage = sr.Percentage
                        };
                    }).ToList()
                };
            }
            catch
            {
                await _uow.RollbackTransactionAsync();
                throw;
            }
        }

        // ─────────────────────────────────────────────────────────────────────────
        // FinalizeGradingAsync — called after HR grades the last manual answer.
        // Re-scores the attempt using ManualScore values, then runs the deferred
        // threshold / ranking / readiness pipeline and notifies the candidate.
        // ─────────────────────────────────────────────────────────────────────────
        public async Task FinalizeGradingAsync(Guid attemptId)
        {
            await _uow.BeginTransactionAsync();
            try
            {
                // 1. Load attempt (tracked)
                var attempt = await _uow.Attempts.Query(track: true)
                    .FirstOrDefaultAsync(a => a.Id == attemptId)
                    ?? throw new NotFoundException("Attempt", attemptId);

                // 2. Load sections with questions + options
                var sections = await _uow.Sections.Query()
                    .Where(s => s.AssessmentId == attempt.AssessmentId)
                    .Include(s => s.AssessmentQuestions)
                        .ThenInclude(aq => aq.Question)
                            .ThenInclude(q => q.Options)
                    .OrderBy(s => s.OrderIndex)
                    .ToListAsync();

                // 3. Load all answers (tracked)
                var answers = await _uow.Answers.Query(track: true)
                    .Where(a => a.AttemptId == attemptId)
                    .ToListAsync();

                // 4. Apply ManualScore to manual answers
                foreach (var ans in answers.Where(a => a.IsManualGradingRequired))
                {
                    var aq = sections.SelectMany(s => s.AssessmentQuestions)
                        .FirstOrDefault(q => q.QuestionId == ans.QuestionId);
                    var maxPts = aq is not null
                        ? (aq.ScorePointsOverride ?? aq.Question.ScorePoints)
                        : 0;
                    var awarded = Math.Min(ans.ManualScore ?? 0, maxPts);
                    ans.ScoreAwarded = awarded;
                    ans.IsCorrect = awarded > 0;
                }

                // 5. Update existing section results in-place (tracked)
                var sectionResults = await _uow.SectionResults.Query(track: true)
                    .Where(sr => sr.AttemptId == attemptId)
                    .Include(sr => sr.Section)
                    .ToListAsync();

                foreach (var section in sections)
                {
                    var sr = sectionResults.FirstOrDefault(r => r.AssessmentSectionId == section.Id);
                    if (sr is null) continue;

                    var secAnswers = answers
                        .Where(a => section.AssessmentQuestions.Any(aq => aq.QuestionId == a.QuestionId))
                        .ToList();

                    var maxScore = section.AssessmentQuestions.Sum(aq =>
                        aq.ScorePointsOverride ?? aq.Question.ScorePoints);
                    var score = secAnswers.Sum(a => a.ScoreAwarded);
                    var pct = maxScore == 0 ? 0 : 100m * score / maxScore;

                    sr.Score = score;
                    sr.MaxScore = maxScore;
                    sr.Percentage = pct;
                }

                // 6. Recalculate weighted aggregates
                decimal overall = 0, technical = 0, softSkills = 0;
                decimal totalWeight = sections.Sum(s => s.WeightPercentage);
                foreach (var section in sections)
                {
                    var sr = sectionResults.FirstOrDefault(r => r.AssessmentSectionId == section.Id);
                    if (sr is null) continue;
                    var wt = totalWeight == 0 ? 0 : section.WeightPercentage / totalWeight;
                    overall += sr.Percentage * wt;
                    if (section.Type is SectionType.Technical or SectionType.Coding)
                        technical += sr.Percentage * wt;
                    else if (section.Type is SectionType.SoftSkills or SectionType.Behavioral)
                        softSkills += sr.Percentage * wt;
                }

                attempt.Percentage = Math.Round(overall, 2);
                attempt.TotalScore = answers.Sum(a => a.ScoreAwarded);
                attempt.TechnicalScore = Math.Round(technical, 2);
                attempt.SoftSkillsScore = Math.Round(softSkills, 2);
                attempt.HasPendingManualGrading = false;

                // 7. Update AssessmentResult (tracked)
                var result = await _uow.Results.Query(track: true)
                    .FirstOrDefaultAsync(r => r.AttemptId == attemptId)
                    ?? throw new NotFoundException("Result not found for this attempt.");

                result.OverallScore = attempt.Percentage;
                result.TechnicalScore = attempt.TechnicalScore;
                result.SoftSkillsScore = attempt.SoftSkillsScore;
                result.RecommendationStatus = MapToRecommendation(attempt.Percentage);
                result.IsFinalized = true;

                await _uow.SaveChangesAsync();

                // 8. Threshold + Ranking + Readiness (now that all scores are final)
                if (attempt.Mode == AttemptMode.Real && attempt.JobApplicationId.HasValue)
                    await _threshold.ApplyAsync(attempt, result);

                if (attempt.Mode == AttemptMode.Real && attempt.CampaignId.HasValue)
                    await _ranking.UpsertAsync(attempt, result);

                await _readiness.RecalculateAsync(attempt.CandidateProfileId, attempt, sectionResults);

                // 9. Notify candidate
                var candidate = await _uow.Candidates.Query()
                    .FirstOrDefaultAsync(c => c.Id == attempt.CandidateProfileId);

                if (candidate is not null)
                    await _notify.CreateAsync(
                        candidate.UserId,
                        "Final Result Ready",
                        $"Your assessment has been fully graded by HR. Final score: {attempt.Percentage:F1}%",
                        NotificationType.AssessmentResultReady,
                        attempt.Id);

                await _uow.SaveChangesAsync();
                await _uow.CommitTransactionAsync();
            }
            catch
            {
                await _uow.RollbackTransactionAsync();
                throw;
            }
        }

        // ─────────────────────────────────────────────────────────────────────────
        // Private helpers
        // ─────────────────────────────────────────────────────────────────────────
        private static decimal ScoreQuestion(Question q, AssessmentAnswer a, int maxPts) =>
        q.Type switch
        {
            QuestionType.SingleChoice =>
                a.SelectedOptionId.HasValue &&
                q.Options.Any(o => o.Id == a.SelectedOptionId && o.IsCorrect)
                    ? maxPts : 0,

            QuestionType.MultipleChoice =>
                // Exact-set match: the selected IDs must equal the correct IDs exactly
                // (no partial credit; no credit for any superset or subset).
                a.SelectedOptionIdsJson != null &&
                q.Options.Where(o => o.IsCorrect)
                         .Select(o => o.Id)
                         .OrderBy(x => x)
                         .SequenceEqual(
                             System.Text.Json.JsonSerializer
                                 .Deserialize<List<Guid>>(a.SelectedOptionIdsJson)!
                                 .OrderBy(x => x))
                    ? maxPts : 0,

            // Open-ended / Coding / Scenario: scored by HR manually.
            // IsManualGradingRequired handles these — ScoreQuestion is not called for them.
            _ => 0
        };

        private static RecommendationStatus MapToRecommendation(decimal pct) => pct switch
        {
            >= 80 => RecommendationStatus.StrongFit,
            >= 65 => RecommendationStatus.GoodFit,
            >= 50 => RecommendationStatus.ReviewNeeded,
            _ => RecommendationStatus.NotRecommended
        };
    }

}

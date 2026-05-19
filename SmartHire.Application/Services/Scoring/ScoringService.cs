using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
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
        // 8-step scoring pipeline (runs inside one transaction)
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
                    ans.ScoreAwarded = ScoreQuestion(aq.Question, ans, maxPts);
                    ans.IsCorrect = ans.ScoreAwarded > 0;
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
                // Step 5 — Persist AssessmentResult
                var result = new AssessmentResult
                {
                    AttemptId = attempt.Id,
                    OverallScore = attempt.Percentage,
                    TechnicalScore = attempt.TechnicalScore,
                    SoftSkillsScore = attempt.SoftSkillsScore,
                    RecommendationStatus = MapToRecommendation(attempt.Percentage)
                };
                await _uow.Results.AddAsync(result);
                await _uow.SaveChangesAsync();
                // Step 6 — Threshold (only for real campaign attempts)
                if (attempt.Mode == AttemptMode.Real && attempt.JobApplicationId.HasValue)
                {
                    await _threshold.ApplyAsync(attempt, result); // updates JobApplication.Statu
                }
                // Step 7 — Update JobApplication.Status already done inside threshold
                // Step 8 — Ranking + readiness + skill gaps
                if (attempt.Mode == AttemptMode.Real && attempt.CampaignId.HasValue)
                    await _ranking.UpsertAsync(attempt, result);
                await _readiness.RecalculateAsync(attempt.CandidateProfileId, attempt, sectionResults);
                // Notify candidate
                var candidate = await _uow.Candidates.Query()
                .FirstOrDefaultAsync(c => c.Id == attempt.CandidateProfileId);

                if (candidate is not null)
                    await _notify.CreateAsync(
                        candidate.UserId,
                        "Result Ready",
                        $"Your assessment result is ready. Score: {attempt.Percentage:F1}%",
                        NotificationType.AssessmentResultReady,
                        attempt.Id);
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
        private static decimal ScoreQuestion(Question q, AssessmentAnswer a, int maxPts) =>
        q.Type switch
        {
            QuestionType.SingleChoice =>
    a.SelectedOptionId.HasValue &&
    q.Options.Any(o => o.Id == a.SelectedOptionId && o.IsCorrect) ? maxPts : 0,
            QuestionType.MultipleChoice =>
    // MVP: exact match
    q.Options.Where(o => o.IsCorrect).Select(o => o.Id).OrderBy(x => x)
    .SequenceEqual(
    (a.SelectedOptionId.HasValue
    ? new[] { a.SelectedOptionId.Value }
    : Array.Empty<Guid>())
    .OrderBy(x => x))
    ? maxPts : 0,
            // Open-ended / coding: requires manual review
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


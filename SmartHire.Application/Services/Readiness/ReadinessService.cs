// SmartHire.Application/Services/Readiness/ReadinessService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Readiness;

public class ReadinessService : IReadinessService
{
    private readonly IUnitOfWork _uow;

    public ReadinessService(IUnitOfWork uow) => _uow = uow;

    // -------------------------------------------------------------------------
    // Sprint 5 — required by ScoringService after every attempt (real + practice)
    // -------------------------------------------------------------------------

    public async Task RecalculateAsync(
    Guid candidateId,
    AssessmentAttempt attempt,
    List<AssessmentSectionResult> sectionResults)
    {
        // 1. Persist a progress snapshot for this attempt
        await _uow.Progress.AddAsync(new CandidateProgressSnapshot
        {
            CandidateProfileId = candidateId,
            AttemptId = attempt.Id,
            OverallScore = attempt.Percentage,
            TechnicalScore = attempt.TechnicalScore,
            SoftSkillsScore = attempt.SoftSkillsScore,
            RecordedAt = DateTime.UtcNow
        });

        // 2. Load last 10 non-cancelled attempts to calculate readiness
        var recentAttempts = await _uow.Attempts.Query()
            .Where(a => a.CandidateProfileId == candidateId &&
                        a.Status != AttemptStatus.Cancelled)
            .OrderByDescending(a => a.SubmittedAt)
            .Take(10)
            .ToListAsync();

        if (!recentAttempts.Any()) return;

        // 3. Calculate the four readiness components
        var techAvg = recentAttempts.Average(a => a.TechnicalScore);
        var softAvg = recentAttempts.Average(a => a.SoftSkillsScore);

        var pcts = recentAttempts.Select(a => a.Percentage).ToList();
        var stdDev = pcts.Count < 2 ? 0 : Math.Sqrt(
            pcts.Select(p => Math.Pow((double)(p - pcts.Average()), 2)).Average());
        var consistency = Math.Max(0, 100 - (decimal)stdDev);

        var started = await _uow.Attempts.Query()
            .CountAsync(a => a.CandidateProfileId == candidateId);
        var submitted = recentAttempts.Count(
            a => a.Status is AttemptStatus.Submitted or AttemptStatus.AutoSubmitted);
        var completion = started == 0 ? 0 : 100m * submitted / started;

        var readiness =
            techAvg * 0.45m +
            softAvg * 0.35m +
            consistency * 0.10m +
            completion * 0.10m;

        // 4. Upsert readiness score row
        var existing = await _uow.Readiness.Query(track: true)
            .FirstOrDefaultAsync(r => r.CandidateProfileId == candidateId);

        if (existing is null)
        {
            await _uow.Readiness.AddAsync(new CandidateReadinessScore
            {
                CandidateProfileId = candidateId,
                OverallReadinessPercentage = Math.Round(readiness, 2),
                TechnicalReadiness = Math.Round(techAvg, 2),
                SoftSkillsReadiness = Math.Round(softAvg, 2),
                ConsistencyScore = Math.Round(consistency, 2),
                CompletionScore = Math.Round(completion, 2),
                LastCalculatedAt = DateTime.UtcNow
            });
        }
        else
        {
            existing.OverallReadinessPercentage = Math.Round(readiness, 2);
            existing.TechnicalReadiness = Math.Round(techAvg, 2);
            existing.SoftSkillsReadiness = Math.Round(softAvg, 2);
            existing.ConsistencyScore = Math.Round(consistency, 2);
            existing.CompletionScore = Math.Round(completion, 2);
            existing.LastCalculatedAt = DateTime.UtcNow;
        }

        // 5. Load threshold ruleset once outside the loop (performance)
        ThresholdRuleSet? ruleset = null;
        if (attempt.Mode == AttemptMode.Real && attempt.CampaignId.HasValue)
        {
            ruleset = await _uow.ThresholdRuleSets.Query()
                .Include(r => r.Rules)
                .FirstOrDefaultAsync(r => r.CampaignId == attempt.CampaignId);
        }

        // 6. Upsert skill gaps per section
        foreach (var sr in sectionResults)
        {
            var section = await _uow.Sections.Query()
                .FirstOrDefaultAsync(s => s.Id == sr.AssessmentSectionId);

            if (section is null || string.IsNullOrEmpty(section.Name))
                continue;

            // Determine target based on attempt mode
            decimal target;

            if (attempt.Mode == AttemptMode.Real && ruleset is not null)
            {
                // Option C — use HR-configured section threshold as the target
                var sectionRule = ruleset.Rules
                    .FirstOrDefault(r => r.AssessmentSectionId == sr.AssessmentSectionId);

                // Fall back to overall minimum score if no per-section rule exists
                if (sectionRule != null && sectionRule.MinimumPercentage > 0)
                {
                    target = sectionRule.MinimumPercentage;
                }
                else if (ruleset.MinimumOverallScore > 0)
                {
                    target = ruleset.MinimumOverallScore;
                }
                else
                {
                    target = GetDefaultTarget(section.Type);
                }
            }
            else
            {
                // Option A — practice mode uses section type defaults
                target = GetDefaultTarget(section.Type);
            }

            var current = sr.Percentage;
            var gap = target - current;

            // No gap — candidate is at or above target, skip
            if (gap <= 0) continue;

            var gapLevel = gap >= 30 ? GapLevel.High
                         : gap >= 15 ? GapLevel.Medium
                         : GapLevel.Low;

            var existingGap = await _uow.SkillGaps.Query(track: true)
                .FirstOrDefaultAsync(g =>
                    g.CandidateProfileId == candidateId &&
                    g.SkillName == section.Name);

            if (existingGap is null)
            {
                await _uow.SkillGaps.AddAsync(new CandidateSkillGap
                {
                    CandidateProfileId = candidateId,
                    SkillName = section.Name,
                    CurrentScore = current,
                    TargetScore = target,
                    GapLevel = gapLevel,
                    RecommendationText = BuildRecommendation(section.Name, gapLevel)
                });
            }
            else
            {
                existingGap.CurrentScore = current;
                existingGap.TargetScore = target;
                existingGap.GapLevel = gapLevel;
                existingGap.RecommendationText = BuildRecommendation(section.Name, gapLevel);
            }
        }

        await _uow.SaveChangesAsync();
    }

    // -------------------------------------------------------------------------
    // Sprint 7 — candidate insights endpoints
    // -------------------------------------------------------------------------

    //public Task<ReadinessScoreDto> GetAsync(Guid candidateId)
    //    => throw new NotImplementedException("Implemented in Sprint 7.");

    //public Task<List<SkillGapDto>> GetSkillGapsAsync(Guid candidateId)
    //    => throw new NotImplementedException("Implemented in Sprint 7.");

    //public Task<List<RecommendationDto>> GetRecommendationsAsync(Guid candidateId)
    //    => throw new NotImplementedException("Implemented in Sprint 7.");

    //public Task<List<ProgressSnapshotDto>> GetProgressAsync(Guid candidateId)
    //    => throw new NotImplementedException("Implemented in Sprint 7.");

    // -------------------------------------------------------------------------
    // Private helper
    // -------------------------------------------------------------------------

    /// <summary>
    /// Generates a recommendation message based on the skill name and
    /// how severe the gap is. Used when creating/updating skill gap rows.
    /// </summary>
    private static string BuildRecommendation(string skill, GapLevel level) =>
        level switch
        {
            GapLevel.High => $"Focus intensely on {skill}. " +
                                $"Practice core concepts and apply them in projects.",
            GapLevel.Medium => $"Strengthen your {skill} knowledge " +
                                $"by doing targeted practice exercises.",
            _ => $"Review {skill} fundamentals to solidify your understanding."
        };

    private static decimal GetDefaultTarget(SectionType type) => type switch
    {
        SectionType.Technical => 75m,
        SectionType.Coding => 80m,
        SectionType.SoftSkills => 70m,
        SectionType.Behavioral => 65m,
        _ => 70m
    };

    
}

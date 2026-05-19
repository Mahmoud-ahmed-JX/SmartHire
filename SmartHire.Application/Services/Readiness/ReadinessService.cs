// SmartHire.Application/Services/Readiness/ReadinessService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Candidate;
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
            AttemptId          = attempt.Id,
            OverallScore       = attempt.Percentage,
            TechnicalScore     = attempt.TechnicalScore,
            SoftSkillsScore    = attempt.SoftSkillsScore,
            RecordedAt         = DateTime.UtcNow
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

        // Consistency = 100 - standard deviation of percentages
        // Lower deviation = more consistent = higher score
        var pcts   = recentAttempts.Select(a => a.Percentage).ToList();
        var stdDev = pcts.Count < 2 ? 0 : Math.Sqrt(
            pcts.Select(p => Math.Pow((double)(p - pcts.Average()), 2)).Average());
        var consistency = Math.Max(0, 100 - (decimal)stdDev);

        // Completion = submitted attempts / all started attempts
        var started   = await _uow.Attempts.Query()
            .CountAsync(a => a.CandidateProfileId == candidateId);
        var submitted = recentAttempts.Count(
            a => a.Status is AttemptStatus.Submitted or AttemptStatus.AutoSubmitted);
        var completion = started == 0 ? 0 : 100m * submitted / started;

        // Readiness formula (from the guide, section 17.8):
        // Technical×0.45 + SoftSkills×0.35 + Consistency×0.10 + Completion×0.10
        var readiness =
            techAvg    * 0.45m +
            softAvg    * 0.35m +
            consistency * 0.10m +
            completion  * 0.10m;

        // 4. Upsert readiness score row
        var existing = await _uow.Readiness.Query(track: true)
            .FirstOrDefaultAsync(r => r.CandidateProfileId == candidateId);

        if (existing is null)
        {
            await _uow.Readiness.AddAsync(new CandidateReadinessScore
            {
                CandidateProfileId         = candidateId,
                OverallReadinessPercentage = Math.Round(readiness,    2),
                TechnicalReadiness         = Math.Round(techAvg,      2),
                SoftSkillsReadiness        = Math.Round(softAvg,      2),
                ConsistencyScore           = Math.Round(consistency,  2),
                CompletionScore            = Math.Round(completion,   2),
                LastCalculatedAt           = DateTime.UtcNow
            });
        }
        else
        {
            existing.OverallReadinessPercentage = Math.Round(readiness,   2);
            existing.TechnicalReadiness         = Math.Round(techAvg,     2);
            existing.SoftSkillsReadiness        = Math.Round(softAvg,     2);
            existing.ConsistencyScore           = Math.Round(consistency, 2);
            existing.CompletionScore            = Math.Round(completion,  2);
            existing.LastCalculatedAt           = DateTime.UtcNow;
        }

        // 5. Upsert skill gaps for every section where the candidate
        //    scored below the target (80%). One row per section name.
        foreach (var sr in sectionResults)
        {
            var section = await _uow.Sections.Query()
                .FirstOrDefaultAsync(s => s.Id == sr.AssessmentSectionId);

            if (section is null || string.IsNullOrEmpty(section.Name))
                continue;

            var target  = 80m;
            var current = sr.Percentage;
            var gap     = target - current;

            // No gap — candidate is at or above target, skip
            if (gap <= 0) continue;

            var gapLevel = gap >= 30 ? GapLevel.High
                         : gap >= 15 ? GapLevel.Medium
                         : GapLevel.Low;

            var existingGap = await _uow.SkillGaps.Query(track: true)
                .FirstOrDefaultAsync(g =>
                    g.CandidateProfileId == candidateId &&
                    g.SkillName          == section.Name);

            if (existingGap is null)
            {
                await _uow.SkillGaps.AddAsync(new CandidateSkillGap
                {
                    CandidateProfileId = candidateId,
                    SkillName          = section.Name,
                    CurrentScore       = current,
                    TargetScore        = target,
                    GapLevel           = gapLevel,
                    RecommendationText = BuildRecommendation(section.Name, gapLevel)
                });
            }
            else
            {
                existingGap.CurrentScore       = current;
                existingGap.GapLevel           = gapLevel;
                existingGap.RecommendationText = BuildRecommendation(section.Name, gapLevel);
            }
        }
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
            GapLevel.High   => $"Focus intensely on {skill}. " +
                                $"Practice core concepts and apply them in projects.",
            GapLevel.Medium => $"Strengthen your {skill} knowledge " +
                                $"by doing targeted practice exercises.",
            _               => $"Review {skill} fundamentals to solidify your understanding."
        };
}

// SmartHire.Application/Services/Readiness/ReadinessService.cs
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Dtos.Insights;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Readiness;

public class ReadinessService : IReadinessService
{
    private readonly IUnitOfWork _uow;
    private readonly IMapper _mapper;
    private readonly IConfiguration _config;

    public ReadinessService(IUnitOfWork uow, IMapper mapper,IConfiguration config)
    {
        _uow = uow;
        _mapper = mapper;
        _config= config;
    }
    private Guid _platformCompanyId => Guid.Parse(_config["Platform:CompanyId"]!);

    // -------------------------------------------------------------------------
    // RecalculateAsync — called by ScoringService after every attempt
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
            .Where(a =>
                a.CandidateProfileId == candidateId &&
                a.Status != AttemptStatus.Cancelled)
            .OrderByDescending(a => a.SubmittedAt)
            .Take(10)
            .ToListAsync();

        if (!recentAttempts.Any()) return;

        // 3. Calculate the four readiness components
        var techAvg = recentAttempts.Average(a => a.TechnicalScore);
        var softAvg = recentAttempts.Average(a => a.SoftSkillsScore);

        var pcts = recentAttempts.Select(a => a.Percentage).ToList();
        var stdDev = pcts.Count < 2
            ? 0
            : Math.Sqrt(
                pcts.Select(p =>
                    Math.Pow((double)(p - pcts.Average()), 2)).Average());
        var consistency = Math.Max(0, 100 - (decimal)stdDev);

        var started = await _uow.Attempts.Query()
            .CountAsync(a => a.CandidateProfileId == candidateId);
        var submitted = recentAttempts.Count(a =>
            a.Status is AttemptStatus.Submitted or AttemptStatus.AutoSubmitted);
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

        // 5. Load threshold ruleset once (only for real campaign attempts)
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

            // Determine target score based on attempt mode
            decimal target;

            if (attempt.Mode == AttemptMode.Real && ruleset is not null)
            {
                // Use HR-configured section threshold as the target
                var sectionRule = ruleset.Rules
                    .FirstOrDefault(r =>
                        r.AssessmentSectionId == sr.AssessmentSectionId);

                if (sectionRule != null && sectionRule.MinimumPercentage > 0)
                    target = sectionRule.MinimumPercentage;
                else if (ruleset.MinimumOverallScore > 0)
                    target = ruleset.MinimumOverallScore;
                else
                    target = GetDefaultTarget(section.Type);
            }
            else
            {
                // Practice mode — use section type defaults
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
                    RecommendationText = BuildRecommendation(
                                            section.Name, gapLevel, current, target)
                });
            }
            else
            {
                existingGap.CurrentScore = current;
                existingGap.TargetScore = target;
                existingGap.GapLevel = gapLevel;
                existingGap.RecommendationText = BuildRecommendation(
                                                    section.Name, gapLevel, current, target);
            }
        }

        await _uow.SaveChangesAsync();
    }

    // -------------------------------------------------------------------------
    // Sprint 7B — candidate insights read methods
    // -------------------------------------------------------------------------

    public async Task<ReadinessScoreDto?> GetAsync(Guid candidateId)
    {
        var r = await _uow.Readiness.Query()
            .FirstOrDefaultAsync(x => x.CandidateProfileId == candidateId);

        if (r is null) return null;

        return _mapper.Map<ReadinessScoreDto>(r);
    }

    public async Task<List<SkillGapDto>> GetSkillGapsAsync(Guid candidateId)
    {
        var gaps = await _uow.SkillGaps.Query()
            .Where(g => g.CandidateProfileId == candidateId)
            .OrderByDescending(g => g.GapLevel)
            .ThenBy(g => g.SkillName)
            .ToListAsync();

        return _mapper.Map<List<SkillGapDto>>(gaps);
    }

    public async Task<List<RecommendationDto>> GetRecommendationsAsync(Guid candidateId)
    {
        // 1. Load High and Medium gaps only
        var gaps = await _uow.SkillGaps.Query()
            .Where(g =>
                g.CandidateProfileId == candidateId &&
                g.GapLevel != GapLevel.Low)
            .ToListAsync();

        if (!gaps.Any()) return new List<RecommendationDto>();

        // 2. Load all published platform practice assessments once
        //    (reuse for matching — avoids N+1 queries)
        var practiceAssessments = await _uow.Assessments.Query()
            .Where(a =>
                a.CompanyId == _platformCompanyId &&
                a.Status == AssessmentStatus.Published)
            .Include(a => a.Sections)
            .ToListAsync();

        // 3. Priority score = gap severity weight × numeric gap distance
        //    High gap = weight 2, Medium gap = weight 1
        //    This ensures High gaps always rank above Medium gaps,
        //    and within the same level, larger gaps rank higher
        var prioritized = gaps
            .Select(g => new
            {
                Gap = g,
                PriorityScore = (g.GapLevel == GapLevel.High ? 2m : 1m)
                                * (g.TargetScore - g.CurrentScore)
            })
            .OrderByDescending(x => x.PriorityScore)
            .ToList();

        // 4. Build result — assign priority rank + find matching assessment
        var result = new List<RecommendationDto>();

        for (int i = 0; i < prioritized.Count; i++)
        {
            var g = prioritized[i].Gap;

            // Match by section type in the practice assessment
            // First try: find an assessment that has a section whose
            // name contains the skill name (case-insensitive)
            // Second try: fall back to section type match
            var match = practiceAssessments.FirstOrDefault(a =>
                a.Sections.Any(s =>
                    s.Name.Contains(g.SkillName,
                        StringComparison.OrdinalIgnoreCase)))
                ?? practiceAssessments.FirstOrDefault(a =>
                    a.Sections.Any(s =>
                        MapSectionTypeToGapSkill(s.Type)
                            .Equals(g.SkillName,
                                StringComparison.OrdinalIgnoreCase)));

            result.Add(new RecommendationDto(
                Id: g.Id,
                SkillName: g.SkillName,
                RecommendationText: g.RecommendationText ?? string.Empty,
                GapLevel: g.GapLevel,
                CurrentScore: g.CurrentScore,
                TargetScore: g.TargetScore,
                Priority: i + 1,
                SuggestedAssessmentId: match?.Id,
                SuggestedAssessmentName: match?.Name,
                SuggestedDurationMinutes: match?.DurationMinutes
            ));
        }

        return result;
    }

    public async Task<List<ProgressSnapshotDto>> GetProgressAsync(Guid candidateId)
    {
        var snapshots = await _uow.Progress.Query()
            .Where(p => p.CandidateProfileId == candidateId)
            .Include(p => p.Attempt).ThenInclude(a => a.Assessment)
            .OrderByDescending(p => p.RecordedAt)
            .Take(20)
            .ToListAsync();

        var attemptIds = snapshots.Select(p => p.AttemptId).Distinct().ToList();

        // Load the real per-section results for these attempts so Progress History
        // can show every section (Technical, General, Coding, Soft Skills, …) rather
        // than only the Technical/Soft buckets stored on the snapshot. The snapshot's
        // TechnicalScore/SoftSkillsScore are weighted contributions, so a General
        // section's contribution would otherwise be invisible.
        var sectionResults = await _uow.SectionResults.Query()
            .Where(sr => attemptIds.Contains(sr.AttemptId))
            .Include(sr => sr.Section)
            .ToListAsync();

        var byAttempt = sectionResults
            .Where(sr => sr.Section != null)
            .GroupBy(sr => sr.AttemptId)
            .ToDictionary(g => g.Key, g => g.ToList());

        return snapshots.Select(p =>
        {
            var breakdown = new List<ProgressSectionBreakdownDto>();
            if (byAttempt.TryGetValue(p.AttemptId, out var secs) && secs.Count > 0)
            {
                var totalWeight = secs.Sum(sr => sr.Section.WeightPercentage);
                breakdown = secs
                    .OrderBy(sr => sr.Section.OrderIndex)
                    .Select(sr => new ProgressSectionBreakdownDto(
                        sr.Section.Name,
                        sr.Section.Type,
                        sr.Percentage,
                        sr.Score,
                        sr.MaxScore,
                        totalWeight == 0
                            ? 0
                            : Math.Round(sr.Percentage * sr.Section.WeightPercentage / totalWeight, 2)
                    ))
                    .ToList();
            }

            return new ProgressSnapshotDto(
                p.AttemptId,
                p.OverallScore,
                p.TechnicalScore,
                p.SoftSkillsScore,
                p.RecordedAt,
                p.Attempt?.Assessment?.Name,
                breakdown
            );
        }).ToList();
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    /// <summary>
    /// Generates a human-readable recommendation using the skill name,
    /// gap severity, and the actual numeric gap so the message is specific
    /// to this candidate's result — no AI needed.
    /// </summary>
    private static string BuildRecommendation(
        string skill, GapLevel level, decimal current, decimal target)
    {
        var gap = (int)(target - current);

        return level switch
        {
            GapLevel.High =>
                $"Your {skill} score is {gap}% below the target. " +
                $"Focus on core concepts and practice regularly " +
                $"with hands-on exercises.",

            GapLevel.Medium =>
                $"You are {gap}% away from the target in {skill}. " +
                $"Review weak areas and attempt more practice " +
                $"questions in this topic.",

            _ =>
                $"You are close to the target in {skill}. " +
                $"A quick review of the fundamentals will close this gap."
        };
    }
    /// <summary>
    /// Maps a SectionType to the skill name candidates
    /// would recognise — used as a fallback for matching
    /// practice assessments to skill gaps.
    /// </summary>
    private static string MapSectionTypeToGapSkill(SectionType type) => type switch
    {
        SectionType.Technical => "Technical",
        SectionType.Coding => "Coding",
        SectionType.SoftSkills => "Soft Skills",
        SectionType.Behavioral => "Behavioral",
        _ => string.Empty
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
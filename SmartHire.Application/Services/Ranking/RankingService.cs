// SmartHire.Application/Services/Ranking/RankingService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Ranking;

public class RankingService : IRankingService
{
    private readonly IUnitOfWork _uow;

    public RankingService(IUnitOfWork uow) => _uow = uow;

    // -------------------------------------------------------------------------
    // Sprint 5 — required by ScoringService after every real attempt
    // -------------------------------------------------------------------------

    public async Task UpsertAsync(AssessmentAttempt attempt, AssessmentResult result)
    {
        // Only runs for real campaign attempts with a job application
        if (!attempt.CampaignId.HasValue || !attempt.JobApplicationId.HasValue)
            return;

        // Calculate the two dynamic components of the final score
        var skillMatchScore   = await CalculateSkillMatchAsync(
            attempt.CandidateProfileId, attempt.CampaignId.Value);
        var behavioralPenalty = CalculateBehavioralPenalty(attempt);

        // FinalScore formula (from the guide, section 17.7):
        // Overall×0.50 + Technical×0.25 + SoftSkills×0.15
        //   + SkillMatch×0.10 − BehavioralPenalty
        var finalScore =
            result.OverallScore    * 0.50m +
            result.TechnicalScore  * 0.25m +
            result.SoftSkillsScore * 0.15m +
            skillMatchScore        * 0.10m -
            behavioralPenalty;

        finalScore = Math.Max(0, Math.Round(finalScore, 2));

        // Upsert the ranking row
        var existing = await _uow.Rankings.Query(track: true)
            .FirstOrDefaultAsync(r =>
                r.CampaignId       == attempt.CampaignId &&
                r.JobApplicationId == attempt.JobApplicationId);

        if (existing is null)
        {
            existing = new CandidateRankingResult
            {
                CampaignId         = attempt.CampaignId.Value,
                JobApplicationId   = attempt.JobApplicationId.Value,
                CandidateProfileId = attempt.CandidateProfileId
            };
            await _uow.Rankings.AddAsync(existing);
        }

        existing.OverallScore         = result.OverallScore;
        existing.TechnicalScore       = result.TechnicalScore;
        existing.SoftSkillsScore      = result.SoftSkillsScore;
        existing.SkillMatchScore      = skillMatchScore;
        existing.BehavioralRiskScore  = behavioralPenalty;
        existing.FinalScore           = finalScore;
        existing.RecommendationStatus = MapRecommendation(finalScore);
        existing.GeneratedAt          = DateTime.UtcNow;

        await _uow.SaveChangesAsync();

        // Recalculate ranks for all candidates in this campaign
        // so FinalRank values stay accurate after every new submission
        await RecalculateRanksInternalAsync(attempt.CampaignId.Value);
    }

    // -------------------------------------------------------------------------
    // Sprint 6 — HR shortlist and compare endpoints
    // -------------------------------------------------------------------------

    //public Task<List<RankingResultDto>> GetShortlistAsync(Guid campaignId)
    //    => throw new NotImplementedException("Implemented in Sprint 6.");

    //public Task<List<RankingResultDto>> CompareAsync(Guid campaignId, Guid[] candidateIds)
    //    => throw new NotImplementedException("Implemented in Sprint 6.");

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    /// <summary>
    /// Recalculates FinalRank for every candidate in a campaign,
    /// ordered descending by FinalScore (rank 1 = best score).
    /// Called internally by UpsertAsync after every new result.
    /// Also exposed for Sprint 6's RecalculateRanksAsync endpoint.
    /// </summary>
    private async Task RecalculateRanksInternalAsync(Guid campaignId)
    {
        var rankings = await _uow.Rankings.Query(track: true)
            .Where(r => r.CampaignId == campaignId)
            .OrderByDescending(r => r.FinalScore)
            .ToListAsync();

        for (int i = 0; i < rankings.Count; i++)
            rankings[i].FinalRank = i + 1;

        await _uow.SaveChangesAsync();
    }

    /// <summary>
    /// Calculates what percentage of the campaign's required skills
    /// the candidate has listed on their profile.
    /// Returns 0 if no required skills are defined for the campaign.
    /// </summary>
    private async Task<decimal> CalculateSkillMatchAsync(
        Guid candidateId, Guid campaignId)
    {
        var required = await _uow.CampaignSkills.Query()
            .Where(s => s.CampaignId == campaignId && s.IsRequired)
            .Select(s => s.SkillName.ToLower())
            .ToListAsync();

        if (!required.Any()) return 0;

        var candidateSkills = await _uow.CandidateSkills.Query()
            .Where(s => s.CandidateProfileId == candidateId)
            .Select(s => s.SkillName.ToLower())
            .ToListAsync();

        var matched = required.Count(r => candidateSkills.Contains(r));
        return 100m * matched / required.Count;
    }

    /// <summary>
    /// Calculates a score penalty based on the candidate's integrity
    /// status. Applied as a deduction from the FinalScore.
    /// </summary>
    private static decimal CalculateBehavioralPenalty(AssessmentAttempt a) =>
        a.IntegrityStatus switch
        {
            IntegrityStatus.Warning      => 10,
            IntegrityStatus.Flagged      => 25,
            IntegrityStatus.Disqualified => 50,
            _                            => 0
        };

    private static RecommendationStatus MapRecommendation(decimal score) => score switch
    {
        >= 80 => RecommendationStatus.StrongFit,
        >= 65 => RecommendationStatus.GoodFit,
        >= 50 => RecommendationStatus.ReviewNeeded,
        _     => RecommendationStatus.NotRecommended
    };
}

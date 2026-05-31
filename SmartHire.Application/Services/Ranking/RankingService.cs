// SmartHire.Application/Services/Ranking/RankingService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Ranking;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Ranking;

public class RankingService : IRankingService
{
    private readonly IUnitOfWork _uow;

    public RankingService(IUnitOfWork uow) => _uow = uow;

    // -------------------------------------------------------------------------
    // UPSERT — called by ScoringService after every real attempt submission
    // -------------------------------------------------------------------------

    public async Task UpsertAsync(AssessmentAttempt attempt, AssessmentResult result)
    {
        if (!attempt.CampaignId.HasValue || !attempt.JobApplicationId.HasValue)
            return;

        var skillMatchScore = await CalculateSkillMatchAsync(
            attempt.CandidateProfileId, attempt.CampaignId.Value);
        var behavioralPenalty = CalculateBehavioralPenalty(attempt);

        var finalScore =
            result.OverallScore * 0.50m +
            result.TechnicalScore * 0.25m +
            result.SoftSkillsScore * 0.15m +
            skillMatchScore * 0.10m -
            behavioralPenalty;

        finalScore = Math.Max(0, Math.Round(finalScore, 2));

        var existing = await _uow.Rankings.Query(track: true)
            .FirstOrDefaultAsync(r =>
                r.CampaignId == attempt.CampaignId &&
                r.JobApplicationId == attempt.JobApplicationId);

        if (existing is null)
        {
            existing = new CandidateRankingResult
            {
                CampaignId = attempt.CampaignId.Value,
                JobApplicationId = attempt.JobApplicationId.Value,
                CandidateProfileId = attempt.CandidateProfileId
            };
            await _uow.Rankings.AddAsync(existing);
        }

        existing.OverallScore = result.OverallScore;
        existing.TechnicalScore = result.TechnicalScore;
        existing.SoftSkillsScore = result.SoftSkillsScore;
        existing.SkillMatchScore = skillMatchScore;
        existing.BehavioralRiskScore = behavioralPenalty;
        existing.FinalScore = finalScore;
        existing.IntegrityStatus = attempt.IntegrityStatus;
        existing.RecommendationStatus = MapRecommendation(finalScore);
        existing.GeneratedAt = DateTime.UtcNow;

        await _uow.SaveChangesAsync();

        // Use internal overload — no ownership check needed here
        // since this is called by ScoringService with trusted data
        await RecalculateRanksInternalAsync(attempt.CampaignId.Value);
    }

    // -------------------------------------------------------------------------
    // RECALCULATE RANKS — public HR endpoint version with ownership check
    // -------------------------------------------------------------------------

    public async Task RecalculateRanksAsync(Guid campaignId, Guid companyId)
    {
        var campaignExists = await _uow.Campaigns.Query()
            .AnyAsync(c => c.Id == campaignId && c.CompanyId == companyId);

        if (!campaignExists)
            throw new NotFoundException("Campaign", campaignId);

        await RecalculateRanksInternalAsync(campaignId);
    }

    // -------------------------------------------------------------------------
    // GET SHORTLIST — all ranked candidates for a campaign, rank 1 first
    // -------------------------------------------------------------------------

    public async Task<List<RankingResultDto>> GetShortlistAsync(
        Guid campaignId, Guid companyId)
    {
        var campaignExists = await _uow.Campaigns.Query()
            .AnyAsync(c => c.Id == campaignId && c.CompanyId == companyId);

        if (!campaignExists)
            throw new NotFoundException("Campaign", campaignId);

        var rankings = await _uow.Rankings.Query()
            .Where(r => r.CampaignId == campaignId)
            .Include(r => r.CandidateProfile)
                .ThenInclude(c => c.User)
            .Include(r => r.CandidateProfile)
                .ThenInclude(c => c.Skills)
            .Include(r => r.JobApplication)
            .OrderByDescending(r => r.FinalScore)  // always order by score — FinalRank in DB may be stale
            .ToListAsync();

        // Assign sequential rank positions in-memory so the list is always 1…N
        return rankings.Select((r, i) => MapToDto(r, i + 1)).ToList();
    }

    // -------------------------------------------------------------------------
    // COMPARE — side-by-side data for selected candidates only
    // -------------------------------------------------------------------------

    public async Task<List<RankingResultDto>> CompareAsync(
        Guid campaignId, Guid[] candidateIds, Guid companyId)
    {
        var campaignExists = await _uow.Campaigns.Query()
            .AnyAsync(c => c.Id == campaignId && c.CompanyId == companyId);

        if (!campaignExists)
            throw new NotFoundException("Campaign", campaignId);

        var rankings = await _uow.Rankings.Query()
            .Where(r => r.CampaignId == campaignId &&
                        candidateIds.Contains(r.CandidateProfileId))
            .Include(r => r.CandidateProfile)
                .ThenInclude(c => c.User)
            .Include(r => r.CandidateProfile)
                .ThenInclude(c => c.Skills)
            .Include(r => r.JobApplication)
            .OrderByDescending(r => r.FinalScore)
            .ToListAsync();

        return rankings.Select((r, i) => MapToDto(r, i + 1)).ToList();
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    // Internal version — no ownership check, used by UpsertAsync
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

    private static RankingResultDto MapToDto(CandidateRankingResult r, int rankOverride) => new(
        FinalRank: rankOverride,
        FinalScore: r.FinalScore,
        OverallScore: r.OverallScore,
        TechnicalScore: r.TechnicalScore,
        SoftSkillsScore: r.SoftSkillsScore,
        SkillMatchScore: r.SkillMatchScore,
        BehavioralRiskScore: r.BehavioralRiskScore,
        RecommendationStatus: r.RecommendationStatus,
        IntegrityStatus: r.IntegrityStatus,
        CandidateFullName: $"{r.CandidateProfile.FirstName} {r.CandidateProfile.LastName}",
        CandidateEmail: r.CandidateProfile.User.Email!,
        CandidateProfileId: r.CandidateProfileId,
        JobApplicationId: r.JobApplicationId,
        ApplicationStatus: r.JobApplication.Status,
        GeneratedAt: r.GeneratedAt
    );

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

    private static decimal CalculateBehavioralPenalty(AssessmentAttempt a) =>
        a.IntegrityStatus switch
        {
            IntegrityStatus.Warning => 10,
            IntegrityStatus.Flagged => 25,
            IntegrityStatus.Disqualified => 50,
            _ => 0
        };

    private static RecommendationStatus MapRecommendation(decimal score) => score switch
    {
        >= 80 => RecommendationStatus.StrongFit,
        >= 65 => RecommendationStatus.GoodFit,
        >= 50 => RecommendationStatus.ReviewNeeded,
        _ => RecommendationStatus.NotRecommended
    };
}
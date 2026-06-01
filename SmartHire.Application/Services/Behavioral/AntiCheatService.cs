// SmartHire.Application/Services/Behavioral/AntiCheatService.cs
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Behavioral;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Behavioral;

public class AntiCheatService : IAntiCheatService
{
    private readonly IUnitOfWork _uow;
    private readonly IMapper _mapper;

    public AntiCheatService(IUnitOfWork uow, IMapper mapper)
        => (_uow, _mapper) = (uow, mapper);

    // -------------------------------------------------------------------------
    // GET — company-level default config
    // -------------------------------------------------------------------------

    public async Task<AntiCheatConfigDto> GetCompanyConfigAsync(Guid companyId)
    {
        var cfg = await _uow.AntiCheatConfigs.Query()
            .FirstOrDefaultAsync(c => c.CampaignId == null &&
                                      c.AssessmentId == null)
            ?? new AntiCheatConfig();

        return _mapper.Map<AntiCheatConfigDto>(cfg);
    }

    // -------------------------------------------------------------------------
    // UPSERT — create or update company-level default config
    // -------------------------------------------------------------------------

    public async Task<AntiCheatConfigDto> UpsertAsync(
        Guid companyId, AntiCheatConfigDto dto)
    {
        var cfg = await _uow.AntiCheatConfigs.Query(track: true)
            .FirstOrDefaultAsync(c => c.CampaignId == null &&
                                      c.AssessmentId == null);

        if (cfg is null)
        {
            cfg = _mapper.Map<AntiCheatConfig>(dto);
            await _uow.AntiCheatConfigs.AddAsync(cfg);
        }
        else
        {
            _mapper.Map(dto, cfg);
        }

        await _uow.SaveChangesAsync();
        return _mapper.Map<AntiCheatConfigDto>(cfg);
    }

    // -------------------------------------------------------------------------
    // GET FLAGS — paginated behavioral flags for a campaign
    // -------------------------------------------------------------------------

    public async Task<PagedResult<BehavioralFlagDto>> GetFlagsAsync(
        Guid campaignId, Guid companyId, int page, int size)
    {
        // Ownership check — campaign must belong to HR's company
        var campaignExists = await _uow.Campaigns.Query()
            .AnyAsync(c => c.Id == campaignId && c.CompanyId == companyId);

        if (!campaignExists)
            throw new NotFoundException("Campaign", campaignId);

        var query = _uow.BehavioralFlags.Query()
            .Where(f => f.CampaignId == campaignId)
            .Include(f => f.CandidateProfile);

        var total = await query.CountAsync();

        var items = await query
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * size)
            .Take(size)
            .Select(f => new BehavioralFlagDto(
                f.Id,
                f.AttemptId,
                f.CandidateProfileId,
                f.CandidateProfile.FirstName + " " + f.CandidateProfile.LastName,
                f.FlagType,
                f.Severity,
                f.Description,
                f.IsResolved,
                f.CreatedAt))
            .ToListAsync();

        return PagedResult<BehavioralFlagDto>.Create(items, total, page, size);
    }

    // -------------------------------------------------------------------------
    // GET FLAG SUMMARIES — one row per attempt with all flags rolled up.
    // Used by BehavioralFlags.tsx so each candidate is a single card.
    // -------------------------------------------------------------------------

    public async Task<PagedResult<BehavioralFlagSummaryDto>> GetFlagSummariesAsync(
        Guid campaignId, Guid companyId, int page, int size)
    {
        var campaignExists = await _uow.Campaigns.Query()
            .AnyAsync(c => c.Id == campaignId && c.CompanyId == companyId);
        if (!campaignExists)
            throw new NotFoundException("Campaign", campaignId);

        var campaign = await _uow.Campaigns.Query()
            .Where(c => c.Id == campaignId)
            .Select(c => new { c.Title })
            .FirstAsync();

        var attemptIds = await _uow.BehavioralFlags.Query()
            .Where(f => f.CampaignId == campaignId)
            .Select(f => f.AttemptId)
            .Distinct()
            .ToListAsync();

        var total = attemptIds.Count;
        var pagedIds = attemptIds
            .Skip((page - 1) * size)
            .Take(size)
            .ToList();

        var rows = await _uow.Attempts.Query()
            .Where(a => pagedIds.Contains(a.Id))
            .Include(a => a.CandidateProfile)
            .Include(a => a.Result)
            .Include(a => a.JobApplication)
            .Select(a => new
            {
                AttemptId = a.Id,
                a.CandidateProfileId,
                JobApplicationId = a.JobApplication != null ? (Guid?)a.JobApplication.Id : null,
                CandidateName = a.CandidateProfile.FirstName + " " + a.CandidateProfile.LastName,
                AppliedAt = a.JobApplication != null ? (DateTime?)a.JobApplication.SubmittedAt : null,
                OverallScore = a.Result != null ? (decimal?)a.Result.OverallScore : null,
                a.StartedAt,
                a.SubmittedAt,
                a.TabSwitchCount,
                a.FocusLossCount,
                a.IntegrityStatus
            })
            .ToListAsync();

        var flagsByAttempt = await _uow.BehavioralFlags.Query()
            .Where(f => pagedIds.Contains(f.AttemptId))
            .ToListAsync();

        // Total answer changes per attempt (sum of AssessmentAnswer.AnswerChangeCount).
        var answerChangesByAttempt = (await _uow.Answers.Query()
                .Where(a => pagedIds.Contains(a.AttemptId))
                .Select(a => new { a.AttemptId, a.AnswerChangeCount })
                .ToListAsync())
            .GroupBy(a => a.AttemptId)
            .ToDictionary(g => g.Key, g => g.Sum(x => x.AnswerChangeCount));

        var maxTabSwitches = await _uow.AntiCheatConfigs.Query()
            .Where(c => c.CampaignId == campaignId)
            .Select(c => (int?)c.MaxTabSwitches)
            .FirstOrDefaultAsync();

        var maxFocusLosses = await _uow.AntiCheatConfigs.Query()
            .Where(c => c.CampaignId == campaignId)
            .Select(c => (int?)c.MaxFocusLosses)
            .FirstOrDefaultAsync();

        var summaries = rows.Select(r =>
        {
            var attemptFlags = flagsByAttempt.Where(f => f.AttemptId == r.AttemptId).ToList();
            int timeSpent = r.SubmittedAt.HasValue
                ? (int)Math.Round((r.SubmittedAt.Value - r.StartedAt).TotalMinutes)
                : (int)Math.Round((DateTime.UtcNow - r.StartedAt).TotalMinutes);

            int integrityPenalty = attemptFlags.Sum(f => f.Severity switch
            {
                SeverityLevel.High => 25,
                SeverityLevel.Medium => 10,
                _ => 3,
            });
            int integrityScore = Math.Max(0, 100 - integrityPenalty);

            var items = attemptFlags.Select(f =>
            {
                var sev = f.Severity switch
                {
                    SeverityLevel.High => "high",
                    SeverityLevel.Medium => "medium",
                    _ => "low",
                };
                int? threshold = f.FlagType.Contains("Tab", StringComparison.OrdinalIgnoreCase)
                    ? maxTabSwitches
                    : f.FlagType.Contains("Focus", StringComparison.OrdinalIgnoreCase)
                        ? maxFocusLosses
                        : null;
                return new BehavioralFlagItemDto(
                    f.Id,
                    f.FlagType,
                    sev,
                    f.Description,
                    threshold,
                    f.IsResolved);
            }).ToList();

            bool allResolved = attemptFlags.Count > 0 && attemptFlags.All(f => f.IsResolved);

            return new BehavioralFlagSummaryDto(
                Id: r.AttemptId,
                CandidateId: r.CandidateProfileId,
                JobApplicationId: r.JobApplicationId,
                CandidateName: r.CandidateName,
                CampaignTitle: campaign.Title,
                AppliedAt: r.AppliedAt,
                OverallScore: r.OverallScore,
                IntegrityScore: integrityScore,
                TimeSpentMinutes: timeSpent,
                TabSwitches: r.TabSwitchCount,
                FocusLosses: r.FocusLossCount,
                AnswerChanges: answerChangesByAttempt.TryGetValue(r.AttemptId, out var ac) ? ac : 0,
                Resolved: allResolved,
                Flags: items);
        }).ToList();

        return PagedResult<BehavioralFlagSummaryDto>.Create(summaries, total, page, size);
    }

    // -------------------------------------------------------------------------
    // GET EVENTS — full event timeline for an attempt
    // -------------------------------------------------------------------------

    public async Task<List<BehaviorEventDto>> GetEventsAsync(
        Guid attemptId, Guid companyId)
    {
        // Verify the attempt belongs to a campaign owned by this company
        var attempt = await _uow.Attempts.Query()
            .FirstOrDefaultAsync(a => a.Id == attemptId)
            ?? throw new NotFoundException("Attempt", attemptId);

        if (attempt.CampaignId.HasValue)
        {
            var campaignExists = await _uow.Campaigns.Query()
                .AnyAsync(c => c.Id == attempt.CampaignId &&
                               c.CompanyId == companyId);

            if (!campaignExists)
                throw new NotFoundException("Attempt", attemptId);
        }

        return await _uow.BehaviorEvents.Query()
            .Where(e => e.AttemptId == attemptId)
            .OrderBy(e => e.OccurredAt)
            .Select(e => new BehaviorEventDto(
                e.EventType,
                e.QuestionId,
                e.MetadataJson,
                e.OccurredAt,
                e.Severity))
            .ToListAsync();
    }

    // -------------------------------------------------------------------------
    // RESOLVE FLAG — HR marks a behavioral flag as reviewed/resolved
    // -------------------------------------------------------------------------

    public async Task ResolveFlagAsync(Guid flagId, Guid hrId, Guid companyId)
    {
        var flag = await _uow.BehavioralFlags.Query(track: true)
            .FirstOrDefaultAsync(f => f.Id == flagId)
            ?? throw new NotFoundException("BehavioralFlag", flagId);

        // Verify the flag's campaign belongs to this company
        if (flag.CampaignId.HasValue)
        {
            var campaignExists = await _uow.Campaigns.Query()
                .AnyAsync(c => c.Id == flag.CampaignId &&
                               c.CompanyId == companyId);

            if (!campaignExists)
                throw new NotFoundException("BehavioralFlag", flagId);
        }

        flag.IsResolved = true;
        flag.ResolvedByHRId = hrId;
        flag.ResolvedAt = DateTime.UtcNow;

        await _uow.SaveChangesAsync();
    }

    // -------------------------------------------------------------------------
    // RESOLVE ALL FLAGS FOR ATTEMPT — used by the candidate-level "Mark Resolved"
    // button on the BehavioralFlags HR page.
    // -------------------------------------------------------------------------

    public async Task<int> ResolveAttemptFlagsAsync(Guid attemptId, Guid hrId, Guid companyId)
    {
        var attempt = await _uow.Attempts.Query()
            .FirstOrDefaultAsync(a => a.Id == attemptId)
            ?? throw new NotFoundException("Attempt", attemptId);

        if (attempt.CampaignId.HasValue)
        {
            var campaignExists = await _uow.Campaigns.Query()
                .AnyAsync(c => c.Id == attempt.CampaignId &&
                               c.CompanyId == companyId);
            if (!campaignExists)
                throw new NotFoundException("Attempt", attemptId);
        }

        var flags = await _uow.BehavioralFlags.Query(track: true)
            .Where(f => f.AttemptId == attemptId && !f.IsResolved)
            .ToListAsync();

        var now = DateTime.UtcNow;
        foreach (var f in flags)
        {
            f.IsResolved = true;
            f.ResolvedByHRId = hrId;
            f.ResolvedAt = now;
        }

        await _uow.SaveChangesAsync();
        return flags.Count;
    }
}
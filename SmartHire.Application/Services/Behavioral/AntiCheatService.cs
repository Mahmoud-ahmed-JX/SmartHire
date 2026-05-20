// SmartHire.Application/Services/Behavioral/AntiCheatService.cs
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Behavioral;
using SmartHire.Domain.Entities.Behavioral;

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
}
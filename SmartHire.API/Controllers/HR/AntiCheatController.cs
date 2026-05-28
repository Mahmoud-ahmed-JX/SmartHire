// SmartHire.API/Controllers/HR/AntiCheatController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Behavioral;
using SmartHire.Infrastructure.Identity;

namespace SmartHire.API.Controllers.HR;

[ApiController]
[Route("api/hr")]
[Authorize(Policy = "RequireHR")]
public class AntiCheatController : ControllerBase
{
    private readonly IAntiCheatService _svc;
    private readonly ICurrentUser _cu;

    public AntiCheatController(IAntiCheatService svc, ICurrentUser cu)
        => (_svc, _cu) = (svc, cu);

    // GET api/hr/anti-cheat/config
    [HttpGet("anti-cheat/config")]
    public async Task<ActionResult<ApiResponse<AntiCheatConfigDto>>> Get()
        => Ok(ApiResponse<AntiCheatConfigDto>.Ok(
            await _svc.GetCompanyConfigAsync(_cu.CompanyId!.Value)));

    // PUT api/hr/anti-cheat/config
    [HttpPut("anti-cheat/config")]
    public async Task<ActionResult<ApiResponse<AntiCheatConfigDto>>> Update(
        [FromBody] AntiCheatConfigDto dto)
        => Ok(ApiResponse<AntiCheatConfigDto>.Ok(
            await _svc.UpsertAsync(_cu.CompanyId!.Value, dto)));

    // GET api/hr/campaigns/{campaignId}/behavioral-flags  (aggregated per attempt)
    [HttpGet("campaigns/{campaignId:guid}/behavioral-flags")]
    public async Task<ActionResult<ApiResponse<PagedResult<BehavioralFlagSummaryDto>>>> Flags(
        Guid campaignId,
        [FromQuery] int page = 1,
        [FromQuery] int size = 20)
        => Ok(ApiResponse<PagedResult<BehavioralFlagSummaryDto>>.Ok(
            await _svc.GetFlagSummariesAsync(
                campaignId, _cu.CompanyId!.Value, page, size)));

    // GET api/hr/campaigns/{campaignId}/behavioral-flags/raw  (per-flag legacy)
    [HttpGet("campaigns/{campaignId:guid}/behavioral-flags/raw")]
    public async Task<ActionResult<ApiResponse<PagedResult<BehavioralFlagDto>>>> RawFlags(
        Guid campaignId,
        [FromQuery] int page = 1,
        [FromQuery] int size = 20)
        => Ok(ApiResponse<PagedResult<BehavioralFlagDto>>.Ok(
            await _svc.GetFlagsAsync(
                campaignId, _cu.CompanyId!.Value, page, size)));

    // GET api/hr/attempts/{attemptId}/behavior-events
    [HttpGet("attempts/{attemptId:guid}/behavior-events")]
    public async Task<ActionResult<ApiResponse<List<BehaviorEventDto>>>> Events(
        Guid attemptId)
        => Ok(ApiResponse<List<BehaviorEventDto>>.Ok(
            await _svc.GetEventsAsync(attemptId, _cu.CompanyId!.Value)));

    // PUT api/hr/behavioral-flags/{flagId}/resolve
    [HttpPut("behavioral-flags/{flagId:guid}/resolve")]
    public async Task<ActionResult<ApiResponse<bool>>> Resolve(Guid flagId)
    {
        await _svc.ResolveFlagAsync(
            flagId, _cu.HRProfileId!.Value, _cu.CompanyId!.Value);
        return Ok(ApiResponse<bool>.Ok(true));
    }

    // POST api/hr/behavioral-flags/{id}/resolve
    // The frontend's BehavioralFlags page passes a candidate-summary id (=
    // attempt id) to resolve every flag on that attempt at once. Falls back
    // to per-flag resolution if the id is actually a flag id.
    [HttpPost("behavioral-flags/{id:guid}/resolve")]
    public async Task<ActionResult<ApiResponse<bool>>> ResolvePost(Guid id)
    {
        try
        {
            await _svc.ResolveFlagAsync(
                id, _cu.HRProfileId!.Value, _cu.CompanyId!.Value);
        }
        catch (SmartHire.Application.Common.Exceptions.NotFoundException)
        {
            await _svc.ResolveAttemptFlagsAsync(
                id, _cu.HRProfileId!.Value, _cu.CompanyId!.Value);
        }
        return Ok(ApiResponse<bool>.Ok(true));
    }
}
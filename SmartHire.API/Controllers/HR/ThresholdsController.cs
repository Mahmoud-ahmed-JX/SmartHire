using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Thresholds;

[ApiController]
[Route("api/hr/campaigns/{campaignId:guid}/threshold-rules")]
[Authorize(Policy = "RequireHR")]
public class ThresholdsController : ControllerBase
{
    private readonly IThresholdService _svc;
    private readonly ICurrentUser _cu;

    public ThresholdsController(IThresholdService svc, ICurrentUser cu)
        => (_svc, _cu) = (svc, cu);

    [HttpGet]
    public async Task<ActionResult<ApiResponse<ThresholdRuleSetDto>>> Get(Guid campaignId)
        => Ok(ApiResponse<ThresholdRuleSetDto>.Ok(
            await _svc.GetAsync(campaignId, _cu.CompanyId!.Value)));

    [HttpPut]
    public async Task<ActionResult<ApiResponse<ThresholdRuleSetDto>>> Upsert(
        Guid campaignId, [FromBody] ThresholdRuleSetDto dto)
        => Ok(ApiResponse<ThresholdRuleSetDto>.Ok(
            await _svc.UpsertAsync(campaignId, dto, _cu.CompanyId!.Value)));

    [HttpPost("/api/hr/campaigns/{campaignId:guid}/apply-thresholds")]
    public async Task<ActionResult<ApiResponse<bool>>> ApplyToAll(Guid campaignId)
    {
        await _svc.ApplyToAllAsync(campaignId, _cu.CompanyId!.Value);
        return Ok(ApiResponse<bool>.Ok(true, "Thresholds re-applied."));
    }
}
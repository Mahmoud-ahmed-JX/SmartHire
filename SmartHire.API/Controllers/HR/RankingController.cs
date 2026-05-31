// SmartHire.API/Controllers/HR/RankingController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Ranking;

namespace SmartHire.API.Controllers.HR;

[ApiController]
[Route("api/hr/campaigns/{campaignId:guid}")]
[Authorize(Policy = "RequireHR")]
public class RankingController : ControllerBase
{
    private readonly IRankingService _svc;
    private readonly ICurrentUser _cu;           // ← was missing

    public RankingController(IRankingService svc, ICurrentUser cu)
        => (_svc, _cu) = (svc, cu);             // ← was missing

    // GET api/hr/campaigns/{campaignId}/ranked-shortlist
    [HttpGet("ranked-shortlist")]
    public async Task<ActionResult<ApiResponse<List<RankingResultDto>>>> Shortlist(
        Guid campaignId)
        => Ok(ApiResponse<List<RankingResultDto>>.Ok(
            await _svc.GetShortlistAsync(campaignId, _cu.CompanyId!.Value))); // ← companyId added

    // POST api/hr/campaigns/{campaignId}/generate-ranking
    [HttpPost("generate-ranking")]
    public async Task<ActionResult<ApiResponse<bool>>> Generate(Guid campaignId)
    {
        await _svc.RecalculateRanksAsync(campaignId, _cu.CompanyId!.Value);
        return Ok(ApiResponse<bool>.Ok(true, "Ranking generated."));
    }

    // POST api/hr/campaigns/{campaignId}/compare-candidates
    // Body: { candidateIds: [guid, guid, ...] }
    [HttpPost("compare-candidates")]
    public async Task<ActionResult<ApiResponse<List<RankingResultDto>>>> Compare(
        Guid campaignId, [FromBody] CompareCandidatesRequestDto request)
        => Ok(ApiResponse<List<RankingResultDto>>.Ok(
            await _svc.CompareAsync(
                campaignId,
                request.CandidateIds?.ToArray() ?? Array.Empty<Guid>(),
                _cu.CompanyId!.Value)));
}
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Analytics;
using SmartHire.Application.Dtos.Campaigns;

namespace SmartHire.API.Controllers.HR
{
    [ApiController]
    [Route("api/hr/campaigns")]
    [Authorize(Policy = "RequireHR")]
    public class CampaignsController : ControllerBase
    {
        private readonly ICampaignService _svc;
        public CampaignsController(ICampaignService svc) => _svc = svc;
        [HttpGet]
        public async Task<ActionResult<ApiResponse<PagedResult<CampaignListDto>>>> Get(
        [FromQuery] CampaignQueryDto q)
        => Ok(ApiResponse<PagedResult<CampaignListDto>>.Ok(await _svc.GetAsync(q)));
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ApiResponse<CampaignDetailDto>>> GetById(Guid id)
        => Ok(ApiResponse<CampaignDetailDto>.Ok(await _svc.GetByIdAsync(id)));
        [HttpPost]
        public async Task<ActionResult<ApiResponse<CampaignDetailDto>>> Create(
        [FromBody] CreateCampaignDto dto)
        {
            var r = await _svc.CreateAsync(dto);
            return StatusCode(201, ApiResponse<CampaignDetailDto>.Ok(r, "Campaign created."));
        }
        [HttpPut("{id:guid}")]
        public async Task<ActionResult<ApiResponse<CampaignDetailDto>>> Update(
        Guid id, [FromBody] UpdateCampaignDto dto)
        => Ok(ApiResponse<CampaignDetailDto>.Ok(await _svc.UpdateAsync(id, dto)));
        [HttpDelete("{id:guid}")]
        public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
        {
            await _svc.DeleteAsync(id);
            return Ok(ApiResponse<bool>.Ok(true));
        }
        [HttpPost("{id:guid}/publish")]
        public async Task<ActionResult<ApiResponse<bool>>> Publish(Guid id)
        => Ok(ApiResponse<bool>.Ok(await _svc.PublishAsync(id), "Campaign published."));
        [HttpPost("{id:guid}/close")]
        public async Task<ActionResult<ApiResponse<bool>>> Close(Guid id)
        => Ok(ApiResponse<bool>.Ok(await _svc.CloseAsync(id), "Campaign closed."));
        [HttpGet("{id:guid}/applicants")]
        public async Task<ActionResult<ApiResponse<PagedResult<ApplicantDto>>>> Applicants(
        Guid id, [FromQuery] int page = 1, [FromQuery] int size = 20)
        => Ok(ApiResponse<PagedResult<ApplicantDto>>.Ok(
        await _svc.GetApplicantsAsync(id, page, size)));

        // GET /api/hr/campaigns/{campaignId}/applicants/{applicationId}
        [HttpGet("{id:guid}/applicants/{applicationId:guid}")]
        public async Task<ActionResult<ApiResponse<ApplicantProfileDto>>> ApplicantProfile(
            Guid id, Guid applicationId)
        => Ok(ApiResponse<ApplicantProfileDto>.Ok(
            await _svc.GetApplicantProfileAsync(id, applicationId)));

        [HttpGet("{id:guid}/analytics")]
        public async Task<ActionResult<ApiResponse<CampaignAnalyticsDto>>> Analytics(
        Guid id, [FromServices] IHRAnalyticsService analytics)
        => Ok(ApiResponse<CampaignAnalyticsDto>.Ok(
        await analytics.GetCampaignAsync(id)));
    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;

namespace SmartHire.API.Controllers.HR
{
    [ApiController]
    [Route("api/hr/campaigns/{campaignId:guid}/assessments")]
    [Authorize(Policy = "RequireHR")]
    public class CampaignAssessmentController : ControllerBase
    {
        private readonly ICampaignAssessmentService _svc;
        public CampaignAssessmentController(ICampaignAssessmentService svc)
        => _svc = svc;
        [HttpPost("link")]
        public async Task<ActionResult<ApiResponse<bool>>> Link(
        Guid campaignId, [FromBody] LinkAssessmentDto dto)
        {
            await _svc.LinkAsync(campaignId, dto);
            return StatusCode(201,
            ApiResponse<bool>.Ok(true, "Assessment linked."));
        }
        [HttpPut("config")]
        public async Task<ActionResult<ApiResponse<bool>>> UpdateConfig(
        Guid campaignId, [FromBody] LinkAssessmentDto dto)
        {
            await _svc.UpdateConfigAsync(campaignId, dto);
            return Ok(ApiResponse<bool>.Ok(true));
        }
        [HttpDelete("unlink")]
        public async Task<ActionResult<ApiResponse<bool>>> Unlink(Guid campaignId)
        {
            await _svc.UnlinkAsync(campaignId);
            return Ok(ApiResponse<bool>.Ok(true));
        }
        [HttpPost("notify-applicants")]
        public async Task<ActionResult<ApiResponse<bool>>> Notify(Guid campaignId)
        {
            await _svc.NotifyApplicantsAsync(campaignId);
            return Ok(ApiResponse<bool>.Ok(true, "Applicants notified."));
        }
    }
}

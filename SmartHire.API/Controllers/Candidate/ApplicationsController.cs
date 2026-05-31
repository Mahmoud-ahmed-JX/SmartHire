using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;

namespace SmartHire.API.Controllers.Candidate
{
    [ApiController]
    [Route("api/candidate/applications")]
    [Authorize(Policy = "RequireCandidate")]
    public class ApplicationsController : ControllerBase
    {
        private readonly IApplicationService _apps;
        private readonly ICurrentUser _cu;

        public ApplicationsController(IApplicationService apps, ICurrentUser cu)
            => (_apps, _cu) = (apps, cu);
        


        [HttpPost("/api/jobs/{campaignId:guid}/apply")]
        public async Task<ActionResult<ApiResponse<JobApplicationDto>>> Apply(
            Guid campaignId, [FromBody] ApplyToCampaignDto dto)
        {
            var r = await _apps.ApplyAsync(campaignId, dto);
            return StatusCode(201, ApiResponse<JobApplicationDto>.Ok(r, "Applied successfully."));
        }

        /// <summary>
        /// this function should retrieve a paginated list of the current candidate's job applications, including details such as the campaign title, company name, application status, and application date. The function should support pagination through query parameters for page number and page size.
        /// </summary>
        /// <param name="page"></param>
        /// <param name="size"></param>
        /// <returns></returns>

        [HttpGet]
        public async Task<ActionResult<ApiResponse<PagedResult<JobApplicationDto>>>> MyApps(
            [FromQuery] int page = 1, [FromQuery] int size = 10)
            => Ok(ApiResponse<PagedResult<JobApplicationDto>>.Ok(
                await _apps.GetMyApplicationsAsync(page, size)));

        // The Withdraw function should perform the following steps:

        [HttpDelete("{id:guid}/withdraw")]
        public async Task<ActionResult<ApiResponse<bool>>> Withdraw(Guid id)
        {
            await _apps.WithdrawAsync(id);
            return Ok(ApiResponse<bool>.Ok(true));
        }

        // GET /api/candidate/applications/{id}/timeline
        [HttpGet("{id:guid}/timeline")]
        public async Task<ActionResult<ApiResponse<List<ApplicationTimelineEventDto>>>> Timeline(Guid id)
            => Ok(ApiResponse<List<ApplicationTimelineEventDto>>.Ok(
                await _apps.GetTimelineAsync(id)));
    }
}

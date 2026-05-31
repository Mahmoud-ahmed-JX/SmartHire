using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Domain.Enums;

namespace SmartHire.API.Controllers.HR
{
    [ApiController]
    [Route("api/hr/campaigns")]
    [Authorize(Policy = "RequireHR")]
    public class ApplicationsController : ControllerBase
    {
        private readonly IApplicationService _appSvc;
        private readonly ICurrentUser _cu;

        public ApplicationsController(IApplicationService appSvc, ICurrentUser cu)
            => (_appSvc, _cu) = (appSvc, cu);

        // PUT /api/hr/campaigns/{campaignId}/applicants/{applicationId}/status
        [HttpPut("{campaignId:guid}/applicants/{applicationId:guid}/status")]
        public async Task<ActionResult<ApiResponse<ApplicationStatus>>> UpdateStatus(
            Guid campaignId,
            Guid applicationId,
            [FromBody] UpdateApplicationStatusDto dto)
        {
            var newStatus = await _appSvc.UpdateStatusAsync(
                campaignId, applicationId, dto,
                hrId: _cu.HRProfileId!.Value,
                companyId: _cu.CompanyId!.Value);

            return Ok(ApiResponse<ApplicationStatus>.Ok(newStatus, "Application status updated."));
        }
    }
}

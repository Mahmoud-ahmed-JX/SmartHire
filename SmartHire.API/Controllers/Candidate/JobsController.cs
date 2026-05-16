using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;

namespace SmartHire.API.Controllers.Candidate
{
    [ApiController]
    [Route("api/jobs")]
    [Authorize(Policy = "RequireCandidate")]
    public class JobsController : ControllerBase
    {
        private readonly IPublicJobService _jobs;
        private readonly ICurrentUser _cu;

        public JobsController(IPublicJobService jobs, ICurrentUser cu)
            => (_jobs, _cu) = (jobs, cu);

        
        [HttpGet]
        public async Task<ActionResult<ApiResponse<PagedResult<CampaignListDto>>>> GetJobs(
            [FromQuery] CampaignQueryDto q)
            => Ok(ApiResponse<PagedResult<CampaignListDto>>.Ok(await _jobs.BrowseAsync(q)));

        
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ApiResponse<CampaignDetailDto>>> GetById(Guid id)
            => Ok(ApiResponse<CampaignDetailDto>.Ok(await _jobs.GetByIdAsync(id)));

        
        [HttpGet("recommended")]
        public async Task<ActionResult<ApiResponse<List<CampaignListDto>>>> Recommended()
            => Ok(ApiResponse<List<CampaignListDto>>.Ok(
                await _jobs.GetRecommendedAsync(_cu.CandidateProfileId!.Value)));
    }
}
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;

namespace SmartHire.API.Controllers.Candidate
{
    [ApiController]
    [Route("api/candidate")]
    [Authorize(Policy = "RequireCandidate")]
    public class SavedJobsController : ControllerBase
    {
        private readonly ISavedJobService _saved;
        private readonly ICurrentUser _cu;

        public SavedJobsController(ISavedJobService saved, ICurrentUser cu)
            => (_saved, _cu) = (saved, cu);

        // GET /api/candidate/saved-jobs
        [HttpGet("saved-jobs")]
        public async Task<ActionResult<ApiResponse<List<CampaignListDto>>>> GetSaved()
            => Ok(ApiResponse<List<CampaignListDto>>.Ok(
                await _saved.GetSavedAsync(_cu.CandidateProfileId!.Value)));

        // POST /api/candidate/saved-jobs/{campaignId}
        [HttpPost("saved-jobs/{campaignId:guid}")]
        public async Task<ActionResult<ApiResponse<object>>> Save(Guid campaignId)
        {
            await _saved.SaveAsync(_cu.CandidateProfileId!.Value, campaignId);
            return Ok(ApiResponse<object>.Ok(null!, "Job saved."));
        }

        // DELETE /api/candidate/saved-jobs/{campaignId}
        [HttpDelete("saved-jobs/{campaignId:guid}")]
        public async Task<ActionResult<ApiResponse<object>>> Unsave(Guid campaignId)
        {
            await _saved.UnsaveAsync(_cu.CandidateProfileId!.Value, campaignId);
            return Ok(ApiResponse<object>.Ok(null!, "Job removed from saved."));
        }
    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Candidates;

namespace SmartHire.API.Controllers.Candidate
{
    [ApiController]
    [Route("api/candidate")]
    [Authorize(Policy = "RequireCandidate")]
    public class CandidateProfileController : ControllerBase
    {
        private readonly ICandidateProfileService _svc;
        private readonly ICurrentUser _cu;
        public CandidateProfileController(ICandidateProfileService svc, ICurrentUser cu)
        => (_svc, _cu) = (svc, cu);
        
        [HttpGet("profile")]
        public async Task<ActionResult<ApiResponse<CandidateProfileDto>>> Get()
        => Ok(ApiResponse<CandidateProfileDto>.Ok(
        await _svc.GetProfileAsync(_cu.CandidateProfileId!.Value)));
        
        [HttpPut("profile")]
        public async Task<ActionResult<ApiResponse<CandidateProfileDto>>> Update(
        [FromBody] UpdateCandidateProfileDto dto)
        => Ok(ApiResponse<CandidateProfileDto>.Ok(
        await _svc.UpdateProfileAsync(_cu.CandidateProfileId!.Value, dto)));
        
        [HttpPost("profile/skills")]
        public async Task<ActionResult<ApiResponse<CandidateSkillDto>>> AddSkill(
        [FromBody] AddSkillDto dto)
        {
            var result = await _svc.AddSkillAsync(_cu.CandidateProfileId!.Value, dto);
            return StatusCode(201, ApiResponse<CandidateSkillDto>.Ok(result));
        }
        
        [HttpDelete("profile/skills/{id:guid}")]
        public async Task<ActionResult<ApiResponse<bool>>> DeleteSkill(Guid id)
        {
            await _svc.RemoveSkillAsync(_cu.CandidateProfileId!.Value, id);
            return Ok(ApiResponse<bool>.Ok(true));
        }
        
        [HttpPost("documents/cv")]
        [EnableRateLimiting("upload")]
        public async Task<ActionResult<ApiResponse<CandidateDocumentDto>>> UploadCv(
        IFormFile file)
        {
            var result = await _svc.UploadCvAsync(_cu.CandidateProfileId!.Value,
            _cu.UserId!.Value, file);
            return StatusCode(201, ApiResponse<CandidateDocumentDto>.Ok(result));
        }
        
        [HttpGet("documents")]
        public async Task<ActionResult<ApiResponse<List<CandidateDocumentDto>>>> GetDocuments()
        => Ok(ApiResponse<List<CandidateDocumentDto>>.Ok(
        await _svc.GetDocumentsAsync(_cu.CandidateProfileId!.Value)));
        
        [HttpDelete("documents/{id:guid}")]
        public async Task<ActionResult<ApiResponse<bool>>> DeleteDocument(Guid id)
        {
            await _svc.DeleteDocumentAsync(_cu.CandidateProfileId!.Value, id);
            return Ok(ApiResponse<bool>.Ok(true));
        }
        
        [HttpPut("documents/{id:guid}/set-default")]
        public async Task<ActionResult<ApiResponse<bool>>> SetDefault(Guid id)
        {
            await _svc.SetDefaultCvAsync(_cu.CandidateProfileId!.Value, id);
            return Ok(ApiResponse<bool>.Ok(true));
        }
        
        [HttpGet("settings")]
        public async Task<ActionResult<ApiResponse<CandidateSettingDto>>> GetSettings()
                        => Ok(ApiResponse<CandidateSettingDto>
                            .Ok(await _svc.GetSettingsAsync(_cu.CandidateProfileId!.Value)));
        
        [HttpPut("settings")]
        public async Task<ActionResult<ApiResponse<bool>>> UpdateSettings(
        [FromBody] UpdateCandidateSettingsDto dto)
        {
            await _svc.UpdateSettingsAsync(_cu.CandidateProfileId!.Value, dto);
            return Ok(ApiResponse<bool>.Ok(true));
        }
    }
}

// SmartHire.API/Controllers/Candidate/InsightsController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Insights;

namespace SmartHire.API.Controllers.Candidate;

[ApiController]
[Route("api/candidate")]
[Authorize(Policy = "RequireCandidate")]
public class InsightsController : ControllerBase
{
    private readonly IReadinessService _readiness;
    private readonly ICurrentUser _cu;

    public InsightsController(IReadinessService readiness, ICurrentUser cu)
    {
        _readiness = readiness;
        _cu = cu;
    }

    // GET /api/candidate/readiness-score
    [HttpGet("readiness-score")]
    public async Task<ActionResult<ApiResponse<ReadinessScoreDto?>>> GetReadiness()
        => Ok(ApiResponse<ReadinessScoreDto?>.Ok(
            await _readiness.GetAsync(_cu.CandidateProfileId!.Value)));

    // GET /api/candidate/skill-gap-analysis
    [HttpGet("skill-gap-analysis")]
    public async Task<ActionResult<ApiResponse<List<SkillGapDto>>>> GetSkillGaps()
        => Ok(ApiResponse<List<SkillGapDto>>.Ok(
            await _readiness.GetSkillGapsAsync(_cu.CandidateProfileId!.Value)));

    // GET /api/candidate/recommendations
    [HttpGet("recommendations")]
    public async Task<ActionResult<ApiResponse<List<RecommendationDto>>>> GetRecommendations()
        => Ok(ApiResponse<List<RecommendationDto>>.Ok(
            await _readiness.GetRecommendationsAsync(_cu.CandidateProfileId!.Value)));

    // GET /api/candidate/progress-history
    [HttpGet("progress-history")]
    public async Task<ActionResult<ApiResponse<List<ProgressSnapshotDto>>>> GetProgress()
        => Ok(ApiResponse<List<ProgressSnapshotDto>>.Ok(
            await _readiness.GetProgressAsync(_cu.CandidateProfileId!.Value)));
}
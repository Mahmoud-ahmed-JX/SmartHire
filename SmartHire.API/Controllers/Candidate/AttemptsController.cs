// SmartHire.API/Controllers/Candidate/AttemptsController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Application.Dtos.Attempts;
using SmartHire.Application.Dtos.Behavioral;
using SmartHire.Domain.Enums;

namespace SmartHire.API.Controllers.Candidate;

[ApiController]
[Route("api/candidate")]
[Authorize(Policy = "RequireCandidate")]
public class AttemptsController : ControllerBase
{
    private readonly IAttemptService _svc;
    private readonly ICurrentUser _cu;
    private readonly IBehaviorEventService _behaviorEventSvc;

    public AttemptsController(
     IAttemptService svc,
     IBehaviorEventService behaviorEventSvc,
     ICurrentUser cu)
    {
        _svc = svc;
        _behaviorEventSvc = behaviorEventSvc;
        _cu = cu;
    }

    // GET /api/candidate/assessments/available
    [HttpGet("assessments/available")]
    public async Task<ActionResult<ApiResponse<List<AssessmentDto>>>> Available()
        => Ok(ApiResponse<List<AssessmentDto>>.Ok(
            await _svc.GetAvailableAsync(_cu.CandidateProfileId!.Value)));

    // POST /api/candidate/assessments/{assessmentId}/start?campaignId={campaignId}
    [HttpPost("assessments/{assessmentId:guid}/start")]
    public async Task<ActionResult<ApiResponse<AttemptStateDto>>> Start(
        Guid assessmentId, [FromQuery] Guid? campaignId)
    {
        var result = await _svc.StartAsync(assessmentId, campaignId);
        return StatusCode(201, ApiResponse<AttemptStateDto>.Ok(result));
    }
    // GET /api/candidate/attempts/{attemptId}/next-question
    // Adaptive testing — server selects next question based on last answer
    [HttpGet("attempts/{attemptId:guid}/next-question")]
    public async Task<ActionResult<ApiResponse<QuestionForAttemptDto?>>> NextQuestion(
        Guid attemptId)
    {
        var question = await _svc.GetNextQuestionAsync(attemptId);

        if (question is null)
            return Ok(ApiResponse<QuestionForAttemptDto?>.Ok(
                null, "No more questions. Submit your attempt."));

        return Ok(ApiResponse<QuestionForAttemptDto?>.Ok(question));
    }

    // GET /api/candidate/attempts/{attemptId}
    [HttpGet("attempts/{attemptId:guid}")]
    public async Task<ActionResult<ApiResponse<AttemptStateDto>>> GetState(Guid attemptId)
        => Ok(ApiResponse<AttemptStateDto>.Ok(
            await _svc.GetStateAsync(attemptId)));

    // POST /api/candidate/attempts/{attemptId}/answers
    [HttpPost("attempts/{attemptId:guid}/answers")]
    public async Task<ActionResult<ApiResponse<bool>>> SaveAnswer(
        Guid attemptId, [FromBody] SaveAnswerDto dto)
    {
        await _svc.SaveAnswerAsync(attemptId, dto);
        return Ok(ApiResponse<bool>.Ok(true));
    }

    // POST /api/candidate/attempts/{attemptId}/submit
    [HttpPost("attempts/{attemptId:guid}/submit")]
    public async Task<ActionResult<ApiResponse<AssessmentResultDto>>> Submit(
    Guid attemptId)
    => Ok(ApiResponse<AssessmentResultDto>.Ok(
        await _svc.SubmitAsync(attemptId, AttemptMode.Real)));

    // GET /api/candidate/attempts/{attemptId}/result
    [HttpGet("attempts/{attemptId:guid}/result")]
    public async Task<ActionResult<ApiResponse<AssessmentResultDto>>> GetResult(
        Guid attemptId)
        => Ok(ApiResponse<AssessmentResultDto>.Ok(
            await _svc.GetResultAsync(attemptId, _cu.CandidateProfileId!.Value)));

    // POST /api/candidate/attempts/{attemptId}/behavior-events
    [HttpPost("attempts/{attemptId:guid}/behavior-events")]
    public async Task<ActionResult<ApiResponse<bool>>> RecordEvent(
    Guid attemptId, [FromBody] BehaviorEventDto dto)
    {
        await _behaviorEventSvc.RecordAsync(
            attemptId, dto, _cu.CandidateProfileId!.Value);  // ← pass candidateId
        return Ok(ApiResponse<bool>.Ok(true));
    }
    
    // ════════════════════════════════════════════════════════════════════════
    // PRACTICE MODE
    // ════════════════════════════════════════════════════════════════════════

    // GET /api/candidate/practice/assessments
    [HttpGet("practice/assessments")]
    public async Task<ActionResult<ApiResponse<List<AssessmentDto>>>> PracticeList()
        => Ok(ApiResponse<List<AssessmentDto>>.Ok(
            await _svc.GetPracticeListAsync()));

    // POST /api/candidate/practice/{assessmentId}/start
    [HttpPost("practice/{assessmentId:guid}/start")]
    public async Task<ActionResult<ApiResponse<AttemptStateDto>>> StartPractice(
        Guid assessmentId)
    {
        var result = await _svc.StartAsync(assessmentId, null);
        return StatusCode(201, ApiResponse<AttemptStateDto>.Ok(result));
    }

    // POST /api/candidate/practice/attempts/{attemptId}/submit
    [HttpPost("practice/attempts/{attemptId:guid}/submit")]
    public async Task<ActionResult<ApiResponse<AssessmentResultDto>>> SubmitPractice(
    Guid attemptId)
    => Ok(ApiResponse<AssessmentResultDto>.Ok(
        await _svc.SubmitAsync(attemptId, AttemptMode.Practice)));

    // GET /api/candidate/practice/history
    [HttpGet("practice/history")]
    public async Task<ActionResult<ApiResponse<PagedResult<PracticeHistoryDto>>>> History(
        [FromQuery] int page = 1, [FromQuery] int size = 10)
        => Ok(ApiResponse<PagedResult<PracticeHistoryDto>>.Ok(
            await _svc.GetPracticeHistoryAsync(
                _cu.CandidateProfileId!.Value, page, size)));
}
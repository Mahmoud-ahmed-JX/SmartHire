// SmartHire.API/Controllers/HR/HRGradingController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Attempts;

namespace SmartHire.API.Controllers.HR;

[ApiController]
[Route("api/hr/grading")]
[Authorize(Policy = "RequireHR")]
public class HRGradingController : ControllerBase
{
    private readonly IGradingService _svc;
    private readonly ICurrentUser _cu;

    public HRGradingController(IGradingService svc, ICurrentUser cu)
        => (_svc, _cu) = (svc, cu);

    // GET api/hr/grading/pending-attempts
    // Returns all submitted attempts for this HR's company that still have
    // at least one ungraded manual answer.
    [HttpGet("pending-attempts")]
    public async Task<ActionResult<ApiResponse<List<PendingGradingAttemptDto>>>> GetPending()
        => Ok(ApiResponse<List<PendingGradingAttemptDto>>.Ok(
            await _svc.GetPendingAttemptsAsync(_cu.CompanyId!.Value)));

    // GET api/hr/grading/attempts/{attemptId}/answers
    // Returns all manual-grading-required answers for a specific attempt.
    [HttpGet("attempts/{attemptId:guid}/answers")]
    public async Task<ActionResult<ApiResponse<List<AttemptAnswerForGradingDto>>>> GetAnswers(
        Guid attemptId)
        => Ok(ApiResponse<List<AttemptAnswerForGradingDto>>.Ok(
            await _svc.GetAnswersForGradingAsync(attemptId, _cu.CompanyId!.Value)));

    // PUT api/hr/grading/attempts/{attemptId}/answers/{answerId}
    // Grades a single answer. Triggers finalization if it was the last ungraded answer.
    [HttpPut("attempts/{attemptId:guid}/answers/{answerId:guid}")]
    public async Task<ActionResult<ApiResponse<string>>> GradeAnswer(
        Guid attemptId, Guid answerId,
        [FromBody] GradeAnswerDto dto)
    {
        await _svc.GradeAnswerAsync(
            attemptId, answerId, dto,
            hrProfileId: _cu.HRProfileId!.Value,
            companyId: _cu.CompanyId!.Value);

        return Ok(ApiResponse<string>.Ok("Grade saved successfully."));
    }

    // PUT api/hr/grading/attempts/{attemptId}/answers/batch
    // Grades multiple answers in a single request.
    // Triggers finalization automatically when all manual answers are graded.
    [HttpPut("attempts/{attemptId:guid}/answers/batch")]
    public async Task<ActionResult<ApiResponse<string>>> BatchGradeAnswers(
        Guid attemptId,
        [FromBody] BatchGradeAnswersDto dto)
    {
        await _svc.BatchGradeAnswersAsync(
            attemptId, dto,
            hrProfileId: _cu.HRProfileId!.Value,
            companyId: _cu.CompanyId!.Value);

        return Ok(ApiResponse<string>.Ok("All grades saved successfully."));
    }
}

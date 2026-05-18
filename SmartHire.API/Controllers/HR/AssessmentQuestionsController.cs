using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Assessments;

namespace SmartHire.API.Controllers.HR;

[ApiController]
[Route("api/hr/assessment-sections/{sectionId:guid}/questions")]
[Authorize(Policy = "RequireHR")]
public class AssessmentQuestionsController : ControllerBase
{
    private readonly IQuestionService _questionService;

    public AssessmentQuestionsController(IQuestionService questionService)
    {
        _questionService = questionService;
    }


    [HttpGet("{questionId:guid}")]
    public async Task<ActionResult<ApiResponse<QuestionDto>>> GetInSection(
        Guid sectionId,
        Guid questionId)
    {
        var result = await _questionService.GetInSectionAsync(sectionId, questionId);
        return Ok(ApiResponse<QuestionDto>.Ok(result));
    }


    [HttpPost]
    public async Task<ActionResult<ApiResponse<QuestionDto>>> AddToSection(
        Guid sectionId,
        [FromBody] CreateQuestionDto dto)
    {
        var result = await _questionService.AddToSectionAsync(sectionId, dto);
        return StatusCode(201, ApiResponse<QuestionDto>.Ok(result, "Question added."));
    }


    [HttpPut("{questionId:guid}")]
    public async Task<ActionResult<ApiResponse<QuestionDto>>> UpdateInSection(
        Guid sectionId,
        Guid questionId,
        [FromBody] CreateQuestionDto dto)
    {
        var result = await _questionService.UpdateInSectionAsync(sectionId, questionId, dto);
        return Ok(ApiResponse<QuestionDto>.Ok(result, "Question updated."));
    }


    [HttpDelete("{questionId:guid}")]
    public async Task<ActionResult<ApiResponse<bool>>> RemoveFromSection(
        Guid sectionId,
        Guid questionId)
    {
        await _questionService.RemoveFromSectionAsync(sectionId, questionId);
        return Ok(ApiResponse<bool>.Ok(true, "Question removed from section."));
    }


    [HttpPut("reorder")]
    public async Task<ActionResult<ApiResponse<bool>>> ReorderInSection(
        Guid sectionId,
        [FromBody] ReorderDto dto)
    {
        await _questionService.ReorderInSectionAsync(sectionId, dto.OrderedIds);
        return Ok(ApiResponse<bool>.Ok(true, "Questions reordered."));
    }
}
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Assessments;

namespace SmartHire.API.Controllers.HR;

[ApiController]
[Route("api/hr/pdf-extraction")]
[Authorize(Policy = "RequireHR")]
public class PdfExtractionController : ControllerBase
{
    private readonly IPdfExtractionJobService _pdfService;
    private readonly ICurrentUser _currentUser;

    public PdfExtractionController(
        IPdfExtractionJobService pdfService,
        ICurrentUser currentUser)
    {
        _pdfService = pdfService;
        _currentUser = currentUser;
    }

    [HttpPost("upload")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<ApiResponse<PdfJobDto>>> Upload(IFormFile file)
    {
        var result = await _pdfService.UploadAndExtractAsync(
            file,
            _currentUser.CompanyId!.Value,
            _currentUser.UserId!.Value
        );

        return StatusCode(201, ApiResponse<PdfJobDto>.Ok(result, "PDF extraction job created."));
    }

    [HttpGet("{jobId:guid}")]
    public async Task<ActionResult<ApiResponse<PdfJobDto>>> GetJob(Guid jobId)
    {
        var result = await _pdfService.GetJobAsync(
            jobId,
            _currentUser.CompanyId!.Value
        );

        return Ok(ApiResponse<PdfJobDto>.Ok(result));
    }

    [HttpGet("{jobId:guid}/draft-questions")]
    public async Task<ActionResult<ApiResponse<List<ExtractedDraftDto>>>> GetDrafts(Guid jobId)
    {
        var result = await _pdfService.GetDraftsAsync(
            jobId,
            _currentUser.CompanyId!.Value
        );

        return Ok(ApiResponse<List<ExtractedDraftDto>>.Ok(result));
    }

    [HttpPost("{jobId:guid}/sections/{sectionId:guid}/convert-selected-to-questions")]
    public async Task<ActionResult<ApiResponse<List<QuestionDto>>>> ConvertSelectedToQuestions(
        Guid jobId,
        Guid sectionId,
        [FromBody] ConvertDraftsDto dto)
    {
        var result = await _pdfService.ConvertAsync(
            jobId,
            sectionId,
            dto.SelectedDraftIds,
            _currentUser.CompanyId!.Value,
            _currentUser.HRProfileId!.Value
        );

        return Ok(ApiResponse<List<QuestionDto>>.Ok(result, "Draft questions converted."));
    }
}
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Assessments;

namespace SmartHire.API.Controllers.Admin;

[ApiController]
[Route("api/admin/pdf-extraction")]
[Authorize(Roles = "Admin")]
public class AdminPdfExtractionController : ControllerBase
{
    private static readonly Guid PlatformCompanyId = Guid.Parse("00000000-0000-0000-0000-000000000001");

    private readonly IPdfExtractionJobService _pdfService;
    private readonly ICurrentUser _currentUser;

    public AdminPdfExtractionController(IPdfExtractionJobService pdfService, ICurrentUser currentUser)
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
            PlatformCompanyId,
            _currentUser.UserId!.Value);

        return StatusCode(201, ApiResponse<PdfJobDto>.Ok(result, "PDF extraction job created."));
    }

    [HttpGet("{jobId:guid}")]
    public async Task<ActionResult<ApiResponse<PdfJobDto>>> GetJob(Guid jobId)
    {
        var result = await _pdfService.GetJobAsync(jobId, PlatformCompanyId);
        return Ok(ApiResponse<PdfJobDto>.Ok(result));
    }

    [HttpGet("{jobId:guid}/draft-questions")]
    public async Task<ActionResult<ApiResponse<List<ExtractedDraftDto>>>> GetDrafts(Guid jobId)
    {
        var result = await _pdfService.GetDraftsAsync(jobId, PlatformCompanyId);
        return Ok(ApiResponse<List<ExtractedDraftDto>>.Ok(result));
    }
}

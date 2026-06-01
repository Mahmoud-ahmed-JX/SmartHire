using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Assessments;

namespace SmartHire.API.Controllers.HR
{
    [ApiController]
    [Route("api/hr/assessments")]
    [Authorize(Policy = "RequireHR")]
    public class AssessmentsController : ControllerBase
    {
        private readonly IAssessmentService _assessmentService;

        public AssessmentsController(IAssessmentService assessmentService)
        {
            _assessmentService = assessmentService;
        }

        [HttpGet]
        public async Task<ActionResult<ApiResponse<PagedResult<AssessmentDto>>>> GetList(
            [FromQuery] int page = 1,
            [FromQuery] int size = 10)
        {
            var result = await _assessmentService.GetListAsync(page, size);
            return Ok(ApiResponse<PagedResult<AssessmentDto>>.Ok(result));
        }

        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ApiResponse<AssessmentDto>>> GetById(Guid id)
        {
            var result = await _assessmentService.GetByIdAsync(id);
            return Ok(ApiResponse<AssessmentDto>.Ok(result));
        }

        [HttpPost]
        public async Task<ActionResult<ApiResponse<AssessmentDto>>> Create(
            [FromBody] CreateAssessmentDto dto)
        {
            var result = await _assessmentService.CreateAsync(dto);
            return StatusCode(201, ApiResponse<AssessmentDto>.Ok(result, "Assessment created."));
        }

        [HttpPut("{id:guid}")]
        public async Task<ActionResult<ApiResponse<AssessmentDto>>> Update(
            Guid id,
            [FromBody] UpdateAssessmentDto dto)
        {
            var result = await _assessmentService.UpdateAsync(id, dto);
            return Ok(ApiResponse<AssessmentDto>.Ok(result, "Assessment updated."));
        }

        [HttpDelete("{id:guid}")]
        public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
        {
            await _assessmentService.DeleteAsync(id);
            return Ok(ApiResponse<bool>.Ok(true, "Assessment deleted."));
        }

        [HttpPost("{id:guid}/publish")]
        public async Task<ActionResult<ApiResponse<bool>>> Publish(Guid id)
        {
            var result = await _assessmentService.PublishAsync(id);
            return Ok(ApiResponse<bool>.Ok(result, "Assessment published."));
        }

        [HttpPost("{id:guid}/archive")]
        public async Task<ActionResult<ApiResponse<bool>>> Archive(Guid id)
        {
            var result = await _assessmentService.ArchiveAsync(id);
            return Ok(ApiResponse<bool>.Ok(result, "Assessment archived."));
        }

        [HttpPost("{id:guid}/duplicate")]
        public async Task<ActionResult<ApiResponse<AssessmentDto>>> Duplicate(Guid id)
        {
            var result = await _assessmentService.DuplicateAsync(id);
            return StatusCode(201, ApiResponse<AssessmentDto>.Ok(result, "Assessment duplicated."));
        }

        [HttpPost("{id:guid}/sections")]
        public async Task<ActionResult<ApiResponse<AssessmentSectionDto>>> AddSection(
            Guid id,
            [FromBody] CreateSectionDto dto)
        {
            var result = await _assessmentService.AddSectionAsync(id, dto);
            return StatusCode(201, ApiResponse<AssessmentSectionDto>.Ok(result, "Section added."));
        }

        [HttpPut("/api/hr/assessment-sections/{sectionId:guid}")]
        public async Task<ActionResult<ApiResponse<AssessmentSectionDto>>> UpdateSection(
            Guid sectionId,
            [FromBody] CreateSectionDto dto)
        {
            var result = await _assessmentService.UpdateSectionAsync(sectionId, dto);
            return Ok(ApiResponse<AssessmentSectionDto>.Ok(result, "Section updated."));
        }

        [HttpDelete("/api/hr/assessment-sections/{sectionId:guid}")]
        public async Task<ActionResult<ApiResponse<bool>>> DeleteSection(Guid sectionId)
        {
            await _assessmentService.DeleteSectionAsync(sectionId);
            return Ok(ApiResponse<bool>.Ok(true, "Section deleted."));
        }

        [HttpPut("{id:guid}/sections/reorder")]
        public async Task<ActionResult<ApiResponse<bool>>> ReorderSections(
            Guid id,
            [FromBody] ReorderDto dto)
        {
            await _assessmentService.ReorderSectionsAsync(id, dto.OrderedIds);
            return Ok(ApiResponse<bool>.Ok(true, "Sections reordered."));
        }

        // GET api/hr/assessments/{id}/linked-campaigns
        // Returns all campaign links for this assessment (active and historic).
        [HttpGet("{id:guid}/linked-campaigns")]
        public async Task<ActionResult<ApiResponse<List<LinkedCampaignSummaryDto>>>> GetLinkedCampaigns(Guid id)
        {
            var result = await _assessmentService.GetLinkedCampaignsAsync(id);
            return Ok(ApiResponse<List<LinkedCampaignSummaryDto>>.Ok(result));
        }
    }
}

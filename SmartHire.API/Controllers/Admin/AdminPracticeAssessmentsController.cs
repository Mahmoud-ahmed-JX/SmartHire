using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Assessments;

namespace SmartHire.API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/practice-assessments")]
    [Authorize(Roles = "Admin")]
    public class AdminPracticeAssessmentsController : ControllerBase
    {
        private readonly IAssessmentService _assessments;
        private readonly IQuestionService _questions;
        private readonly ICurrentUser _cu;

        public AdminPracticeAssessmentsController(
            IAssessmentService assessments,
            IQuestionService questions,
            ICurrentUser cu)
        {
            _assessments = assessments;
            _questions = questions;
            _cu = cu;
        }

        // ── List all platform practice assessments ───────────────────────────────
        [HttpGet]
        public async Task<ActionResult<ApiResponse<PagedResult<AssessmentDto>>>> GetAll(
            [FromQuery] int page = 1, [FromQuery] int size = 10)
        {
            var result = await _assessments.GetListAsync(page, size);
            return Ok(ApiResponse<PagedResult<AssessmentDto>>.Ok(result));
        }

        // ── Get one practice assessment by ID ────────────────────────────────────
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ApiResponse<AssessmentDto>>> GetById(Guid id)
        {
            var result = await _assessments.GetByIdAsync(id);
            return Ok(ApiResponse<AssessmentDto>.Ok(result));
        }

        // ── Create a new practice assessment (draft) ─────────────────────────────
        [HttpPost]
        public async Task<ActionResult<ApiResponse<AssessmentDto>>> Create(
            [FromBody] CreateAssessmentDto dto)
        {
            var result = await _assessments.CreateAsync(dto);
            return StatusCode(201, ApiResponse<AssessmentDto>.Ok(result,
                "Practice assessment created."));
        }

        // ── Update a draft practice assessment ───────────────────────────────────
        [HttpPut("{id:guid}")]
        public async Task<ActionResult<ApiResponse<AssessmentDto>>> Update(
            Guid id, [FromBody] UpdateAssessmentDto dto)
        {
            var result = await _assessments.UpdateAsync(id, dto);
            return Ok(ApiResponse<AssessmentDto>.Ok(result));
        }

        // ── Delete a draft practice assessment ───────────────────────────────────
        [HttpDelete("{id:guid}")]
        public async Task<ActionResult<ApiResponse<bool>>> Delete(Guid id)
        {
            await _assessments.DeleteAsync(id);
            return Ok(ApiResponse<bool>.Ok(true, "Practice assessment deleted."));
        }

        // ── Publish a practice assessment ────────────────────────────────────────
        [HttpPost("{id:guid}/publish")]
        public async Task<ActionResult<ApiResponse<bool>>> Publish(Guid id)
        {
            var result = await _assessments.PublishAsync(id);
            return Ok(ApiResponse<bool>.Ok(result, "Practice assessment published."));
        }

        // ── Archive a practice assessment ────────────────────────────────────────
        [HttpPost("{id:guid}/archive")]
        public async Task<ActionResult<ApiResponse<bool>>> Archive(Guid id)
        {
            var result = await _assessments.ArchiveAsync(id);
            return Ok(ApiResponse<bool>.Ok(result, "Practice assessment archived."));
        }

        // ── Duplicate a practice assessment ──────────────────────────────────────
        [HttpPost("{id:guid}/duplicate")]
        public async Task<ActionResult<ApiResponse<AssessmentDto>>> Duplicate(Guid id)
        {
            var result = await _assessments.DuplicateAsync(id);
            return StatusCode(201, ApiResponse<AssessmentDto>.Ok(result,
                "Practice assessment duplicated."));
        }

        // ════════════════════════════════════════════════════════════════════════
        // SECTIONS
        // ════════════════════════════════════════════════════════════════════════

        // ── Add a section ────────────────────────────────────────────────────────
        [HttpPost("{assessmentId:guid}/sections")]
        public async Task<ActionResult<ApiResponse<AssessmentSectionDto>>> AddSection(
            Guid assessmentId, [FromBody] CreateSectionDto dto)
        {
            var result = await _assessments.AddSectionAsync(assessmentId, dto);
            return StatusCode(201, ApiResponse<AssessmentSectionDto>.Ok(result,
                "Section added."));
        }

        // ── Update a section ─────────────────────────────────────────────────────
        [HttpPut("sections/{sectionId:guid}")]
        public async Task<ActionResult<ApiResponse<AssessmentSectionDto>>> UpdateSection(
            Guid sectionId, [FromBody] CreateSectionDto dto)
        {
            var result = await _assessments.UpdateSectionAsync(sectionId, dto);
            return Ok(ApiResponse<AssessmentSectionDto>.Ok(result));
        }

        // ── Delete a section ─────────────────────────────────────────────────────
        [HttpDelete("sections/{sectionId:guid}")]
        public async Task<ActionResult<ApiResponse<bool>>> DeleteSection(Guid sectionId)
        {
            await _assessments.DeleteSectionAsync(sectionId);
            return Ok(ApiResponse<bool>.Ok(true, "Section deleted."));
        }

        // ── Reorder sections ─────────────────────────────────────────────────────
        [HttpPut("{assessmentId:guid}/sections/reorder")]
        public async Task<ActionResult<ApiResponse<bool>>> ReorderSections(
            Guid assessmentId, [FromBody] List<Guid> orderedIds)
        {
            await _assessments.ReorderSectionsAsync(assessmentId, orderedIds);
            return Ok(ApiResponse<bool>.Ok(true, "Sections reordered."));
        }

        // ════════════════════════════════════════════════════════════════════════
        // QUESTIONS
        // ════════════════════════════════════════════════════════════════════════

        [HttpPost("sections/{sectionId:guid}/questions")]
        public async Task<ActionResult<ApiResponse<QuestionDto>>> AddQuestion(
            Guid sectionId, [FromBody] CreateQuestionDto dto)
        {
            var result = await _questions.AddToSectionAsync(sectionId, dto);
            return StatusCode(201, ApiResponse<QuestionDto>.Ok(result, "Question added."));
        }

        [HttpPut("sections/{sectionId:guid}/questions/{questionId:guid}")]
        public async Task<ActionResult<ApiResponse<QuestionDto>>> UpdateQuestion(
            Guid sectionId, Guid questionId, [FromBody] CreateQuestionDto dto)
        {
            var result = await _questions.UpdateInSectionAsync(sectionId, questionId, dto);
            return Ok(ApiResponse<QuestionDto>.Ok(result));
        }

        [HttpDelete("sections/{sectionId:guid}/questions/{questionId:guid}")]
        public async Task<ActionResult<ApiResponse<bool>>> DeleteQuestion(
            Guid sectionId, Guid questionId)
        {
            await _questions.RemoveFromSectionAsync(sectionId, questionId);
            return Ok(ApiResponse<bool>.Ok(true, "Question removed."));
        }

        [HttpPut("sections/{sectionId:guid}/questions/reorder")]
        public async Task<ActionResult<ApiResponse<bool>>> ReorderQuestions(
            Guid sectionId, [FromBody] List<Guid> orderedIds)
        {
            await _questions.ReorderInSectionAsync(sectionId, orderedIds);
            return Ok(ApiResponse<bool>.Ok(true, "Questions reordered."));
        }
    }
}

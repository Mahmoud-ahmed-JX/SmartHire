// SmartHire.Application/Dtos/Attempts/BatchGradeAnswersDto.cs
namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// One grade entry inside a batch-grade request.
/// </summary>
/// <param name="AnswerId">ID of the AssessmentAnswer to grade.</param>
/// <param name="ManualScore">Score to award. Must be between 0 and the question's max score.</param>
/// <param name="ManualFeedback">Optional feedback shown to candidate after finalization.</param>
public record BatchGradeItemDto(Guid AnswerId, decimal ManualScore, string? ManualFeedback);

/// <summary>
/// Request body for PUT /api/hr/grading/attempts/{attemptId}/answers/batch.
/// HR grades all (or some) manual answers in a single round-trip.
/// FinalizeGradingAsync is triggered automatically when every manual answer for
/// the attempt is graded.
/// </summary>
public record BatchGradeAnswersDto(List<BatchGradeItemDto> Grades);

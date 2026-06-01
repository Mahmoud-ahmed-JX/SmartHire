// SmartHire.Application/Dtos/Attempts/GradeAnswerDto.cs
namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// Request DTO sent by HR to grade a single open-ended/scenario/coding answer.
/// Input DTO → record.
/// </summary>
/// <param name="ManualScore">Score to award. Must be between 0 and the question's max score.</param>
/// <param name="ManualFeedback">Optional feedback shown to candidate after finalization.</param>
public record GradeAnswerDto(decimal ManualScore, string? ManualFeedback);

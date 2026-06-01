// SmartHire.Application/Dtos/Attempts/SaveAnswerDto.cs
namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// Sent by the candidate to save their answer for one question.
/// • SingleChoice  → populate SelectedOptionId only.
/// • MultipleChoice → populate SelectedOptionIds only (one or more option IDs).
/// • OpenEnded      → populate TextAnswer only.
/// Input DTO → record.
/// </summary>
public record SaveAnswerDto(
    Guid QuestionId,
    Guid? SelectedOptionId,
    List<Guid>? SelectedOptionIds,
    string? TextAnswer,
    int TimeSpentSeconds
);

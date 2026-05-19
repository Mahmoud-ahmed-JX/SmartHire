// SmartHire.Application/Dtos/Attempts/SaveAnswerDto.cs
namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// Sent by the candidate to save their answer for one question.
/// Either SelectedOptionId (MCQ) or TextAnswer (open-ended) is
/// populated — not both.
/// Input DTO → record.
/// </summary>
public record SaveAnswerDto(
    Guid QuestionId,
    Guid? SelectedOptionId,
    string? TextAnswer,
    int TimeSpentSeconds
);

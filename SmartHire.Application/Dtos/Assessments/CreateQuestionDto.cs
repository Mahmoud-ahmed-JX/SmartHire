using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Assessments;

public record CreateQuestionDto(
    string Text,
    QuestionType Type,
    QuestionCategory Category,
    string? Topic,
    AssessmentDifficulty Difficulty,
    int ScorePoints,
    string? CodeSnippet,
    string? ImageUrl,
    string? Explanation,
    List<CreateOptionDto> Options
);

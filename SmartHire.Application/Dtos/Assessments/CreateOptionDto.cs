namespace SmartHire.Application.Dtos.Assessments;

public record CreateOptionDto(
    string Text,
    bool IsCorrect,
    int OrderIndex
);

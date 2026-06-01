using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Assessments;

public record CreateAssessmentDto(
    string Name,
    string? Description,
    string? Instructions,
    int DurationMinutes,
    AssessmentDifficulty Difficulty,
    bool IsAdaptive = false
);

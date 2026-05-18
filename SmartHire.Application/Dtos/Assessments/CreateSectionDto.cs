using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Assessments;

public record CreateSectionDto(
    string Name,
    SectionType Type,
    decimal WeightPercentage,
    int? TimeLimitMinutes,
    AssessmentDifficulty Difficulty,
    int OrderIndex
);

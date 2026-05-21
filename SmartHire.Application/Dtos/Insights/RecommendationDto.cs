
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Insights;

public record RecommendationDto(
    Guid Id,
    string SkillName,
    string RecommendationText,
    GapLevel GapLevel,
    decimal CurrentScore,
    decimal TargetScore,
    int Priority,                        // 1 = most urgent
    Guid? SuggestedAssessmentId,         // null if no matching practice assessment
    string? SuggestedAssessmentName,
    int? SuggestedDurationMinutes
);
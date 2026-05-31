namespace SmartHire.Application.Dtos.Analytics;

public record ExtendedMetricsDto(
    decimal AverageTechnicalScore,
    decimal AverageSoftSkillsScore,
    double? AverageTimeSpentMinutes,
    decimal AssessmentDropoffRate);

// SmartHire.Application/Dtos/Attempts/AssessmentResultDto.cs
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// The final scorecard returned to the candidate (and HR) after
/// an attempt is submitted and scored.
/// Output DTO → class.
/// </summary>
public class AssessmentResultDto
{
    public Guid AttemptId { get; set; }
    public decimal OverallScore { get; set; }
    public decimal TechnicalScore { get; set; }
    public decimal SoftSkillsScore { get; set; }
    public decimal Percentage { get; set; }
    public bool PassedThreshold { get; set; }
    public IntegrityStatus IntegrityStatus { get; set; }
    public RecommendationStatus RecommendationStatus { get; set; }
    public List<SectionResultDto> SectionResults { get; set; } = new();
}

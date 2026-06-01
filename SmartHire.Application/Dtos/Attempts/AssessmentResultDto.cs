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
    /// <summary>
    /// True when at least one answer is still pending HR manual grading.
    /// Candidates should see a "pending review" message instead of a final score.
    /// </summary>
    public bool HasPendingManualGrading { get; set; }
    /// <summary>
    /// False until all manual grading is complete (or the attempt had no manual questions).
    /// </summary>
    public bool IsFinalized { get; set; }
    public List<SectionResultDto> SectionResults { get; set; } = new();

    /// <summary>
    /// Per-answer feedback for manual-graded questions (OpenEnded, Scenario, Coding).
    /// Populated even when pending so the candidate can see which questions are
    /// awaiting review; score and feedback are null until HR grades the answer.
    /// </summary>
    public List<ManualAnswerFeedbackDto> ManualFeedback { get; set; } = new();
}

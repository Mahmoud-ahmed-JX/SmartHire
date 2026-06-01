// SmartHire.Application/Dtos/Attempts/PendingGradingAttemptDto.cs
namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// Summary of an assessment attempt that still has at least one ungraded manual answer.
/// Returned by GET /hr/grading/pending-attempts.
/// Output DTO → class.
/// </summary>
public class PendingGradingAttemptDto
{
    public Guid AttemptId { get; set; }
    public string CandidateName { get; set; } = default!;
    public string CandidateEmail { get; set; } = default!;
    public string AssessmentName { get; set; } = default!;
    public Guid CampaignId { get; set; }
    public DateTime SubmittedAt { get; set; }

    /// <summary>Total number of answers that require manual grading for this attempt.</summary>
    public int TotalManualQuestions { get; set; }

    /// <summary>Number of those answers that HR has already graded.</summary>
    public int GradedCount { get; set; }
}

using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Assessments;

public class AssessmentDto
{
    public Guid Id { get; set; }

    /// <summary>
    /// When this assessment is surfaced as a *startable real assessment*
    /// (e.g. from GetAvailableAsync), this is the campaign the candidate must
    /// start it under. Null for practice / generic listings.
    /// </summary>
    public Guid? CampaignId { get; set; }

    /// <summary>
    /// When the candidate already has a resumable (InProgress, not expired)
    /// attempt for this campaign+assessment, this is that attempt's id.
    /// Null means the candidate should start a fresh attempt.
    /// </summary>
    public Guid? ExistingAttemptId { get; set; }

    /// <summary>Status of the existing attempt (only set when ExistingAttemptId is set).</summary>
    public AttemptStatus? AttemptStatus { get; set; }

    /// <summary>Expiry of the existing in-progress attempt, if any.</summary>
    public DateTime? ExpiresAt { get; set; }

    /// <summary>Seconds left on the existing in-progress attempt, if any.</summary>
    public int? SecondsRemaining { get; set; }

    public string Name { get; set; } = default!;

    public string? Description { get; set; }

    public int DurationMinutes { get; set; }

    public AssessmentDifficulty Difficulty { get; set; }

    public AssessmentStatus Status { get; set; }

    public bool IsReusable { get; set; }

    /// <summary>Whether adaptive testing is enabled for this assessment.</summary>
    public bool IsAdaptive { get; set; }

    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// When the campaign assessment window closes (populated by GetAvailableAsync).
    /// Null for practice / HR listing views.
    /// </summary>
    public DateTime? AvailableUntil { get; set; }

    public List<AssessmentSectionDto> Sections { get; set; } = new();

    public int TotalQuestions { get; set; }

    public int LinkedCampaignsCount { get; set; }

    public decimal? AverageScore { get; set; }
}

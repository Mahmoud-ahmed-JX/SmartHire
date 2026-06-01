// SmartHire.Application/Dtos/Attempts/AttemptAnswerForGradingDto.cs
namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// Detailed view of a single candidate answer that requires manual grading.
/// Returned by GET /hr/grading/attempts/{attemptId}/answers.
/// Output DTO → class.
/// </summary>
public class AttemptAnswerForGradingDto
{
    public Guid AnswerId { get; set; }
    public Guid QuestionId { get; set; }
    public string QuestionText { get; set; } = default!;
    public string QuestionType { get; set; } = default!;

    /// <summary>Code snippet / starter template for Coding questions. Null for others.</summary>
    public string? CodeSnippet { get; set; }

    /// <summary>The text answer written by the candidate.</summary>
    public string? TextAnswer { get; set; }

    /// <summary>Maximum score achievable for this question.</summary>
    public int MaxScore { get; set; }

    public bool IsManuallyGraded { get; set; }
    public decimal? ManualScore { get; set; }
    public string? ManualFeedback { get; set; }
    public DateTime? GradedAt { get; set; }
}

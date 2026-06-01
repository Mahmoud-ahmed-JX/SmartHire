namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// Per-answer feedback returned to the candidate after an attempt is finalized.
/// Only included in AssessmentResultDto when the result is finalized.
/// </summary>
public class ManualAnswerFeedbackDto
{
    public string QuestionText { get; set; } = default!;
    public string QuestionType { get; set; } = default!;
    public string? TextAnswer { get; set; }
    public decimal? ManualScore { get; set; }
    public int MaxScore { get; set; }
    public string? ManualFeedback { get; set; }
    public bool IsGraded { get; set; }
}

// SmartHire.Application/Dtos/Attempts/AttemptStateDto.cs
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// Returned to the candidate when they start or resume an attempt.
/// Contains everything needed to render the exam UI.
/// Output DTO → class.
/// </summary>
public class AttemptStateDto
{
    public Guid AttemptId { get; set; }
    public AttemptStatus Status { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public int SecondsRemaining { get; set; }
    public int CurrentQuestionIndex { get; set; }
    public bool TabSwitchDetection { get; set; } = true;
    public bool FocusLossDetection { get; set; } = true;
    public int MaxTabSwitches { get; set; } = 3;
    public int MaxFocusLosses { get; set; } = 5;
    public bool AutoSubmitOnViolation { get; set; }

    /// <summary>
    /// Question/answer order is fully resolved server-side (see AttemptService).
    /// These flags are informational so the candidate UI can reflect the active config.
    /// </summary>
    public bool RandomizeQuestions { get; set; }
    public bool RandomizeAnswers { get; set; }

    /// <summary>
    /// When true the frontend measures and sends per-question time on each save.
    /// When false it sends 0 (no meaningful per-question timing is recorded).
    /// </summary>
    public bool TrackTimePerQuestion { get; set; } = true;

    /// <summary>
    /// When true the frontend emits an AnswerChanged behavior event when a candidate
    /// changes an already-answered question. When false no such events are sent.
    /// </summary>
    public bool TrackAnswerChanges { get; set; } = true;

    /// <summary>
    /// True only when the HR anti-cheat config has CameraDetectionEnabled set.
    /// Frontend must not request camera permission when this is false.
    /// </summary>
    public bool CameraEnabled { get; set; }

    /// <summary>
    /// True when this is an adaptive attempt — the frontend must call
    /// GET /attempts/{attemptId}/next-question one question at a time instead
    /// of rendering the full Questions list.
    /// </summary>
    public bool IsAdaptive { get; set; }

    /// <summary>
    /// Full question list for non-adaptive attempts.
    /// Always empty for adaptive attempts — use the next-question endpoint instead.
    /// </summary>
    public List<QuestionForAttemptDto> Questions { get; set; } = new();
}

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
    public int MaxTabSwitches { get; set; } = 3;
    public int MaxFocusLosses { get; set; } = 5;
    public bool AutoSubmitOnViolation { get; set; }
    public List<QuestionForAttemptDto> Questions { get; set; } = new();
}

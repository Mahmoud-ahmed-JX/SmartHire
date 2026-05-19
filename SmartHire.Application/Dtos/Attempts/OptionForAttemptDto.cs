// SmartHire.Application/Dtos/Attempts/OptionForAttemptDto.cs
namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// One answer option shown to the candidate during an attempt.
/// IsCorrect is intentionally excluded — never expose the answer
/// key to the candidate while the attempt is active.
/// Output DTO → class.
/// </summary>
public class OptionForAttemptDto
{
    public Guid Id { get; set; }
    public string Text { get; set; } = default!;
    public int OrderIndex { get; set; }
}

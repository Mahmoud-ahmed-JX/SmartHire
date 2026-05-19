// SmartHire.Application/Dtos/Attempts/QuestionForAttemptDto.cs
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// A single question shown to the candidate during an attempt.
/// Note: IsCorrect is intentionally NOT included — it must never
/// be sent to the candidate while the attempt is in progress.
/// Output DTO → class.
/// </summary>
public class QuestionForAttemptDto
{
    public Guid QuestionId { get; set; }
    public string Text { get; set; } = default!;
    public QuestionType Type { get; set; }
    public string? CodeSnippet { get; set; }
    public string? ImageUrl { get; set; }
    public int OrderIndex { get; set; }
    public int ScorePoints { get; set; }
    public List<OptionForAttemptDto> Options { get; set; } = new();
}

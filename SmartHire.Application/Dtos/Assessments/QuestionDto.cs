using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Assessments;

public class QuestionDto
{
    public Guid Id { get; set; }

    public string Text { get; set; } = default!;

    public QuestionType Type { get; set; }

    public QuestionCategory Category { get; set; }

    public string? Topic { get; set; }

    public AssessmentDifficulty Difficulty { get; set; }

    public int ScorePoints { get; set; }

    public string? CodeSnippet { get; set; }

    public string? ImageUrl { get; set; }

    public bool IsArchived { get; set; }

    public List<QuestionOptionDto> Options { get; set; } = new();
}
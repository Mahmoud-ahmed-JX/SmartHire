namespace SmartHire.Application.Dtos.Assessments;

public class QuestionOptionDto
{
    public Guid Id { get; set; }

    public string Text { get; set; } = default!;

    public bool IsCorrect { get; set; }

    public int OrderIndex { get; set; }
}

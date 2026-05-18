using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Assessments;

public class AssessmentSectionDto
{
    public Guid Id { get; set; }

    public string Name { get; set; } = default!;

    public SectionType Type { get; set; }

    public decimal WeightPercentage { get; set; }

    public int? TimeLimitMinutes { get; set; }

    public AssessmentDifficulty Difficulty { get; set; }

    public int OrderIndex { get; set; }

    public List<QuestionDto> Questions { get; set; } = new();
}
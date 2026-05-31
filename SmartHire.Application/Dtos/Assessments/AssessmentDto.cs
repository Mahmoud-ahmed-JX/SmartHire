using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Assessments;

public class AssessmentDto
{
    public Guid Id { get; set; }

    public string Name { get; set; } = default!;

    public string? Description { get; set; }

    public int DurationMinutes { get; set; }

    public AssessmentDifficulty Difficulty { get; set; }

    public AssessmentStatus Status { get; set; }

    public bool IsReusable { get; set; }

    public DateTime CreatedAt { get; set; }

    public List<AssessmentSectionDto> Sections { get; set; } = new();

    public int TotalQuestions { get; set; }

    public int LinkedCampaignsCount { get; set; }

    public decimal? AverageScore { get; set; }
}

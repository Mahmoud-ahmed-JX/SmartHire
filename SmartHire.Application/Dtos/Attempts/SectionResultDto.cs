// SmartHire.Application/Dtos/Attempts/SectionResultDto.cs
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Attempts;

/// <summary>
/// Score breakdown for one section, included inside AssessmentResultDto.
/// Output DTO → class.
/// </summary>
public class SectionResultDto
{
    public string SectionName { get; set; } = default!;
    public SectionType Type { get; set; }
    public decimal Score { get; set; }
    public decimal MaxScore { get; set; }
    public decimal Percentage { get; set; }
}

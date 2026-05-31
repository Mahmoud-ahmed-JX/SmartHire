using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Insights
{
    public record ProgressSnapshotDto(
    Guid AttemptId,
    decimal OverallScore,
    decimal TechnicalScore,
    decimal SoftSkillsScore,
    DateTime RecordedAt,
    string? AssessmentName,
    IReadOnlyList<ProgressSectionBreakdownDto> SectionBreakdown
);
}

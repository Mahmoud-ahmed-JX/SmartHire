using SmartHire.Domain.Enums;

namespace SmartHire.Application.Dtos.Insights
{
    /// <summary>
    /// One section's contribution to a single attempt, surfaced in Progress History
    /// so the candidate sees the real breakdown (Technical / General / Coding / …)
    /// instead of only the Technical & Soft-skills buckets.
    /// Percentage is the section's own score; WeightedContribution is how much that
    /// section adds to the attempt's overall score (its share of the total weight).
    /// </summary>
    public record ProgressSectionBreakdownDto(
        string SectionName,
        SectionType SectionType,
        decimal Percentage,
        decimal Score,
        decimal MaxScore,
        decimal WeightedContribution
    );
}

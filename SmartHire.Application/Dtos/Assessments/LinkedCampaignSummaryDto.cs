// SmartHire.Application/Dtos/Assessments/LinkedCampaignSummaryDto.cs
namespace SmartHire.Application.Dtos.Assessments;

/// <summary>
/// Summary of a campaign that uses (or has used) a specific assessment.
/// Returned by GET /api/hr/assessments/{id}/linked-campaigns.
/// </summary>
public record LinkedCampaignSummaryDto(
    Guid CampaignId,
    string Title,
    bool IsActive,
    DateTime StartDateTime,
    DateTime EndDateTime
);

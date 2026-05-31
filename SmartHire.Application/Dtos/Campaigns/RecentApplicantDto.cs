using SmartHire.Domain.Enums;
using System;

namespace SmartHire.Application.Dtos.Campaigns
{
    // Used by the HR Dashboard's "Recent Applications" panel.
    // Frontend (HRDashboard.tsx) reads: id, candidateName, role, score, status, submittedAt.
    public record RecentApplicantDto(
        Guid Id,
        Guid CandidateId,
        string CandidateName,
        string Role,           // campaign title
        Guid CampaignId,
        int Score,             // 0 if not yet assessed
        string Status,         // "qualified" | "review" | "rejected"
        DateTime SubmittedAt
    );
}

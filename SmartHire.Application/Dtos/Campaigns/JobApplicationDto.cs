using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Campaigns
{
    public record JobApplicationDto(
Guid Id, Guid CampaignId, string CampaignTitle, string CompanyName,
ApplicationStatus Status, DateTime SubmittedAt,
Guid? AttemptId, Guid? AssessmentId,
// Status + expiry of the latest real attempt (if any) so the candidate UI can
// decide between "Start Assessment" and "Resume Assessment".
AttemptStatus? LatestAttemptStatus = null, DateTime? AttemptExpiresAt = null,
// End of the active campaign assessment window so the UI can show the deadline
// and mark the assessment as expired when the window has passed.
DateTime? AssessmentWindowEnd = null
);
}

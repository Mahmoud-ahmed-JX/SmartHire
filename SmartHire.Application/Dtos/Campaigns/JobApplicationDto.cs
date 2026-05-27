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
Guid? AttemptId, Guid? AssessmentId
);
}

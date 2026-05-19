using SmartHire.Application.Dtos.Campaigns;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface ICampaignAssessmentService
    {
        Task LinkAsync(Guid campaignId, LinkAssessmentDto dto);
        Task UpdateConfigAsync(Guid campaignId, LinkAssessmentDto dto);
        Task UnlinkAsync(Guid campaignId);
        Task NotifyApplicantsAsync(Guid campaignId);
    }
}

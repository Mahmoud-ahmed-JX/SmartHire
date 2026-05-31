using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IApplicationService
    {
        Task<JobApplicationDto> ApplyAsync(Guid campaignId, ApplyToCampaignDto dto);
        Task<bool> WithdrawAsync(Guid applicationId);
        Task<PagedResult<JobApplicationDto>> GetMyApplicationsAsync(int page, int size);
        Task<List<ApplicationTimelineEventDto>> GetTimelineAsync(Guid applicationId);
        Task<ApplicationStatus> UpdateStatusAsync(
            Guid campaignId, Guid applicationId,
            UpdateApplicationStatusDto dto,
            Guid hrId, Guid companyId);
    }
}

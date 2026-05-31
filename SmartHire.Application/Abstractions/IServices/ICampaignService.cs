using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface ICampaignService
    {
        Task<PagedResult<CampaignListDto>> GetAsync(CampaignQueryDto q);
        Task<CampaignDetailDto> GetByIdAsync(Guid id);
        Task<CampaignDetailDto> CreateAsync(CreateCampaignDto dto);
        Task<CampaignDetailDto> UpdateAsync(Guid id, UpdateCampaignDto dto);
        Task<bool> DeleteAsync(Guid id);
        Task<bool> PublishAsync(Guid id);
        Task<bool> CloseAsync(Guid id);
        Task<PagedResult<ApplicantDto>> GetApplicantsAsync(Guid campaignId, int page, int size);
        Task<ApplicantProfileDto> GetApplicantProfileAsync(Guid campaignId, Guid applicationId);
    }
}

using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Campaigns;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface IPublicJobService
    {
        Task<PagedResult<CampaignListDto>> BrowseAsync(CampaignQueryDto q);
        Task<CampaignDetailDto> GetByIdAsync(Guid id);
        Task<List<CampaignListDto>> GetRecommendedAsync(Guid candidateId);
    }
}

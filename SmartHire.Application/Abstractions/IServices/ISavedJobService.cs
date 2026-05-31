using SmartHire.Application.Dtos.Campaigns;

namespace SmartHire.Application.Abstractions.IServices
{
    public interface ISavedJobService
    {
        Task<List<CampaignListDto>> GetSavedAsync(Guid candidateId);
        Task SaveAsync(Guid candidateId, Guid campaignId);
        Task UnsaveAsync(Guid candidateId, Guid campaignId);
    }
}

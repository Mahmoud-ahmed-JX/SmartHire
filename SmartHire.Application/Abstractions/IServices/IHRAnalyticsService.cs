// SmartHire.Application/Abstractions/IServices/IHRAnalyticsService.cs
using SmartHire.Application.Dtos.Analytics;

namespace SmartHire.Application.Abstractions.IServices;

public interface IHRAnalyticsService
{
    Task<HROverviewDto> GetOverviewAsync(Guid companyId);
    Task<List<CampaignAnalyticsDto>> GetCampaignsAsync(Guid companyId);
    Task<CampaignAnalyticsDto> GetCampaignAsync(Guid campaignId);
    Task<List<SectionAnalyticsDto>> GetSectionsAsync(Guid companyId);
    Task<BehavioralAnalyticsDto> GetBehavioralAsync(Guid companyId);
    Task<decimal> GetCompletionRateAsync(Guid companyId);
    Task<decimal> GetPassRateAsync(Guid companyId);
    Task<HiringFunnelDto> GetFunnelAsync(Guid companyId);
    Task<List<ScoreDistributionItemDto>> GetScoreDistributionAsync(Guid companyId);
    Task<List<MonthlyTrendItemDto>> GetMonthlyTrendAsync(Guid companyId);
    Task<ExtendedMetricsDto> GetExtendedMetricsAsync(Guid companyId);
}
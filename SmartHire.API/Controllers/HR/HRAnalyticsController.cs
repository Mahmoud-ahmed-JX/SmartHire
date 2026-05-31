// SmartHire.API/Controllers/HR/HRAnalyticsController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common;
using SmartHire.Application.Dtos.Analytics;

namespace SmartHire.API.Controllers.HR;

[ApiController]
[Route("api/hr/analytics")]
[Authorize(Policy = "RequireHR")]
public class HRAnalyticsController : ControllerBase
{
    private readonly IHRAnalyticsService _svc;
    private readonly ICurrentUser _cu;

    public HRAnalyticsController(IHRAnalyticsService svc, ICurrentUser cu)
    {
        _svc = svc;
        _cu = cu;
    }

    // GET /api/hr/analytics/overview
    [HttpGet("overview")]
    public async Task<ActionResult<ApiResponse<HROverviewDto>>> Overview()
        => Ok(ApiResponse<HROverviewDto>.Ok(
            await _svc.GetOverviewAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/campaigns
    [HttpGet("campaigns")]
    public async Task<ActionResult<ApiResponse<List<CampaignAnalyticsDto>>>> Campaigns()
        => Ok(ApiResponse<List<CampaignAnalyticsDto>>.Ok(
            await _svc.GetCampaignsAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/sections
    [HttpGet("sections")]
    public async Task<ActionResult<ApiResponse<List<SectionAnalyticsDto>>>> Sections()
        => Ok(ApiResponse<List<SectionAnalyticsDto>>.Ok(
            await _svc.GetSectionsAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/behavioral
    [HttpGet("behavioral")]
    public async Task<ActionResult<ApiResponse<BehavioralAnalyticsDto>>> Behavioral()
        => Ok(ApiResponse<BehavioralAnalyticsDto>.Ok(
            await _svc.GetBehavioralAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/completion-rate
    [HttpGet("completion-rate")]
    public async Task<ActionResult<ApiResponse<decimal>>> CompletionRate()
        => Ok(ApiResponse<decimal>.Ok(
            await _svc.GetCompletionRateAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/pass-rate
    [HttpGet("pass-rate")]
    public async Task<ActionResult<ApiResponse<decimal>>> PassRate()
        => Ok(ApiResponse<decimal>.Ok(
            await _svc.GetPassRateAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/funnel
    [HttpGet("funnel")]
    public async Task<ActionResult<ApiResponse<HiringFunnelDto>>> Funnel()
        => Ok(ApiResponse<HiringFunnelDto>.Ok(
            await _svc.GetFunnelAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/score-distribution
    [HttpGet("score-distribution")]
    public async Task<ActionResult<ApiResponse<List<ScoreDistributionItemDto>>>> ScoreDistribution()
        => Ok(ApiResponse<List<ScoreDistributionItemDto>>.Ok(
            await _svc.GetScoreDistributionAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/monthly-trend
    [HttpGet("monthly-trend")]
    public async Task<ActionResult<ApiResponse<List<MonthlyTrendItemDto>>>> MonthlyTrend()
        => Ok(ApiResponse<List<MonthlyTrendItemDto>>.Ok(
            await _svc.GetMonthlyTrendAsync(_cu.CompanyId!.Value)));

    // GET /api/hr/analytics/extended-metrics
    [HttpGet("extended-metrics")]
    public async Task<ActionResult<ApiResponse<ExtendedMetricsDto>>> ExtendedMetrics()
        => Ok(ApiResponse<ExtendedMetricsDto>.Ok(
            await _svc.GetExtendedMetricsAsync(_cu.CompanyId!.Value)));
}
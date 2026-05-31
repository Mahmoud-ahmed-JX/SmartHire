// SmartHire.Application/Services/Analytics/HRAnalyticsService.cs
using Microsoft.EntityFrameworkCore;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Dtos.Analytics;
using SmartHire.Domain.Enums;

namespace SmartHire.Application.Services.Analytics;

public class HRAnalyticsService : IHRAnalyticsService
{
    private readonly IUnitOfWork _uow;
    private readonly ICurrentUser _cu;

    public HRAnalyticsService(IUnitOfWork uow, ICurrentUser cu)
    {
        _uow = uow;
        _cu = cu;
    }

    // ── Overview ──────────────────────────────────────────────────────────────
    /// Provides a high-level summary of all campaigns for a company, including:
    /// - Total number of campaigns
    /// - Number of active campaigns
    /// - Total number of applicants
    /// - Overall pass rate
    /// - Overall completion rate
    /// - Average overall score
    public async Task<HROverviewDto> GetOverviewAsync(Guid companyId)
    {
        var campaignIds = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var activeCampaigns = await _uow.Campaigns.Query()
            .CountAsync(c =>
                c.CompanyId == companyId &&
                c.Status == CampaignStatus.Published);

        var totalApplicants = await _uow.Applications.Query()
            .CountAsync(a => campaignIds.Contains(a.CampaignId));

        var attempts = await _uow.Attempts.Query()
            .Where(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value))
            .Select(a => a.Status)
            .ToListAsync();

        var submitted = attempts.Count(s =>
            s == AttemptStatus.Submitted ||
            s == AttemptStatus.AutoSubmitted);

        var passed = await _uow.Results.Query()
            .CountAsync(r =>
                r.Attempt.CampaignId.HasValue &&
                campaignIds.Contains(r.Attempt.CampaignId!.Value) &&
                r.PassedThreshold);

        var avgScore = submitted == 0 ? 0m :
            await _uow.Results.Query()
                .Where(r =>
                    r.Attempt.CampaignId.HasValue &&
                    campaignIds.Contains(r.Attempt.CampaignId!.Value))
                .AverageAsync(r => (decimal?)r.OverallScore) ?? 0m;

        // Average days-to-hire: time between application submission and the
        // moment the candidate moved to the Hired status (via status history)
        var hiredPairs = await _uow.StatusHistory.Query()
            .Where(h =>
                h.ToStatus == ApplicationStatus.Hired &&
                campaignIds.Contains(h.JobApplication.CampaignId))
            .Select(h => new
            {
                Submitted = h.JobApplication.SubmittedAt,
                Hired = h.ChangedAt
            })
            .ToListAsync();
        double? avgDaysToHire = hiredPairs.Count == 0
            ? null
            : Math.Round(hiredPairs.Average(p => (p.Hired - p.Submitted).TotalDays), 2);

        return new HROverviewDto(
            TotalCampaigns: campaignIds.Count,
            ActiveCampaigns: activeCampaigns,
            TotalApplicants: totalApplicants,
            OverallPassRate: submitted == 0 ? 0 :
                                   Math.Round(100m * passed / submitted, 2),
            OverallCompletionRate: attempts.Count == 0 ? 0 :
                                   Math.Round(100m * submitted / attempts.Count, 2),
            AverageOverallScore: Math.Round(avgScore, 2),
            AverageTimeToHireDays: avgDaysToHire);
    }

    // ── Per-campaign analytics ────────────────────────────────────────────────
    /// Provides detailed analytics for a specific campaign, including:
    /// - Total number of applicants
    /// - Total number of attempts
    /// - Overall completion rate
    /// - Overall pass rate
    /// - Average score
    public async Task<CampaignAnalyticsDto> GetCampaignAsync(Guid campaignId)
    {
        var campaign = await _uow.Campaigns.Query()
        .FirstOrDefaultAsync(c =>
        c.Id == campaignId &&
        c.CompanyId == _cu.CompanyId)
    ?? throw new NotFoundException("Campaign", campaignId);

        var appCount = await _uow.Applications.Query()
            .CountAsync(a => a.CampaignId == campaignId);

        var attempts = await _uow.Attempts.Query()
            .Where(a => a.CampaignId == campaignId)
            .ToListAsync();

        var submitted = attempts.Count(a =>
            a.Status == AttemptStatus.Submitted ||
            a.Status == AttemptStatus.AutoSubmitted);

        var passed = await _uow.Results.Query()
            .CountAsync(r =>
                r.Attempt.CampaignId == campaignId &&
                r.PassedThreshold);

        var avgScore = attempts.Count == 0 ? 0m :
            await _uow.Results.Query()
                .Where(r => r.Attempt.CampaignId == campaignId)
                .AverageAsync(r => (decimal?)r.OverallScore) ?? 0m;

        var flagRate = attempts.Count == 0 ? 0m :
            Math.Round(
                100m * attempts.Count(a =>
                    a.IntegrityStatus != IntegrityStatus.Clean)
                / attempts.Count, 2);

        return new CampaignAnalyticsDto(
            CampaignId: campaignId,
            CampaignTitle: campaign.Title,
            TotalApplicants: appCount,
            TotalAttempts: attempts.Count,
            CompletionRate: attempts.Count == 0 ? 0 :
                              Math.Round(100m * submitted / attempts.Count, 2),
            PassRate: submitted == 0 ? 0 :
                              Math.Round(100m * passed / submitted, 2),
            AverageScore: Math.Round(avgScore, 2),
            IntegrityFlagRate: flagRate);
    }

    // ── All campaigns for company ─────────────────────────────────────────────
    /// Retrieves analytics for all campaigns of a company, returning a list of
    public async Task<List<CampaignAnalyticsDto>> GetCampaignsAsync(Guid companyId)
    {
        var ids = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var result = new List<CampaignAnalyticsDto>();
        foreach (var id in ids)
            result.Add(await GetCampaignAsync(id));

        return result;
    }

    // ── Section performance ───────────────────────────────────────────────────
    // Provides average performance metrics for each section type across all campaigns of a company, including:
    // - Average score percentage
    // - Number of attempts
    public async Task<List<SectionAnalyticsDto>> GetSectionsAsync(Guid companyId)
    {
        return await _uow.SectionResults.Query()
            .Include(sr => sr.Section)
            .Include(sr => sr.Attempt)
                .ThenInclude(a => a.Assessment)
            .Where(sr =>
                sr.Attempt.Assessment.CompanyId == companyId &&
                sr.Attempt.Mode == AttemptMode.Real)
            .GroupBy(sr => new { sr.Section.Name, sr.Section.Type })
            .Select(g => new SectionAnalyticsDto(
                g.Key.Name,
                g.Key.Type,
                Math.Round(g.Average(sr => sr.Percentage), 2),
                g.Count()))
            .ToListAsync();
    }

    // ── Behavioral analytics ──────────────────────────────────────────────────
    // Provides insights into behavioral flags across all campaigns of a company, including:
    // - Total number of flags
    // - Flag rate (flags per attempt)
    public async Task<BehavioralAnalyticsDto> GetBehavioralAsync(Guid companyId)
    {
        var campaignIds = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var flags = await _uow.BehavioralFlags.Query()
            .Where(f =>
                f.CampaignId.HasValue &&
                campaignIds.Contains(f.CampaignId!.Value))
            .ToListAsync();

        var totalAttempts = await _uow.Attempts.Query()
            .CountAsync(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value));

        var flagRate = totalAttempts == 0 ? 0m :
            Math.Round(100m * flags.Count / totalAttempts, 2);

        return new BehavioralAnalyticsDto(
            TotalFlags: flags.Count,
            FlagRate: flagRate,
            HighSeverityFlags: flags.Count(f => f.Severity == SeverityLevel.High),
            MediumSeverityFlags: flags.Count(f => f.Severity == SeverityLevel.Medium),
            LowSeverityFlags: flags.Count(f => f.Severity == SeverityLevel.Low));
    }

    // ── Completion rate ───────────────────────────────────────────────────────
    // Calculates the percentage of assessment attempts that were completed (submitted) out of all attempts for a company's campaigns.
    public async Task<decimal> GetCompletionRateAsync(Guid companyId)
    {
        var campaignIds = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var attempts = await _uow.Attempts.Query()
            .Where(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value))
            .Select(a => a.Status)
            .ToListAsync();

        if (!attempts.Any()) return 0m;

        var submitted = attempts.Count(s =>
            s == AttemptStatus.Submitted ||
            s == AttemptStatus.AutoSubmitted);

        return Math.Round(100m * submitted / attempts.Count, 2);
    }

    // ── Pass rate ─────────────────────────────────────────────────────────────
    public async Task<decimal> GetPassRateAsync(Guid companyId)
    {
        var campaignIds = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var submitted = await _uow.Attempts.Query()
            .CountAsync(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value) &&
                (a.Status == AttemptStatus.Submitted ||
                 a.Status == AttemptStatus.AutoSubmitted));

        if (submitted == 0) return 0m;

        var passed = await _uow.Results.Query()
            .CountAsync(r =>
                r.Attempt.CampaignId.HasValue &&
                campaignIds.Contains(r.Attempt.CampaignId!.Value) &&
                r.PassedThreshold);

        return Math.Round(100m * passed / submitted, 2);
    }

    // ── Hiring funnel ─────────────────────────────────────────────────────────
    public async Task<HiringFunnelDto> GetFunnelAsync(Guid companyId)
    {
        var campaignIds = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var applied = await _uow.Applications.Query()
            .CountAsync(a => campaignIds.Contains(a.CampaignId));

        var started = await _uow.Attempts.Query()
            .CountAsync(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value));

        var completed = await _uow.Attempts.Query()
            .CountAsync(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value) &&
                (a.Status == AttemptStatus.Submitted ||
                 a.Status == AttemptStatus.AutoSubmitted));

        var passed = await _uow.Results.Query()
            .CountAsync(r =>
                r.Attempt.CampaignId.HasValue &&
                campaignIds.Contains(r.Attempt.CampaignId!.Value) &&
                r.PassedThreshold);

        var shortlisted = await _uow.Applications.Query()
            .CountAsync(a =>
                campaignIds.Contains(a.CampaignId) &&
                a.Status == ApplicationStatus.Shortlisted);

        var hired = await _uow.Applications.Query()
            .CountAsync(a =>
                campaignIds.Contains(a.CampaignId) &&
                a.Status == ApplicationStatus.Hired);

        return new HiringFunnelDto(applied, started, completed, passed, shortlisted, hired);
    }

    // ── Score distribution ────────────────────────────────────────────────────
    public async Task<List<ScoreDistributionItemDto>> GetScoreDistributionAsync(Guid companyId)
    {
        var campaignIds = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var scores = await _uow.Results.Query()
            .Where(r =>
                r.Attempt.CampaignId.HasValue &&
                campaignIds.Contains(r.Attempt.CampaignId!.Value))
            .Select(r => r.OverallScore)
            .ToListAsync();

        var labels = new[] {
            "0–10%", "11–20%", "21–30%", "31–40%", "41–50%",
            "51–60%", "61–70%", "71–80%", "81–90%", "91–100%"
        };

        var result = new List<ScoreDistributionItemDto>();
        for (int i = 0; i < 10; i++)
        {
            decimal low  = i * 10m;
            decimal high = (i + 1) * 10m;
            var count = i == 9
                ? scores.Count(s => s >= low && s <= 100m)
                : scores.Count(s => s >= low && s < high);
            result.Add(new ScoreDistributionItemDto(labels[i], count));
        }
        return result;
    }

    // ── Monthly trend (last 12 months) ────────────────────────────────────────
    public async Task<List<MonthlyTrendItemDto>> GetMonthlyTrendAsync(Guid companyId)
    {
        var campaignIds = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var cutoff = DateTime.UtcNow.AddMonths(-12);

        var appsByMonth = await _uow.Applications.Query()
            .Where(a => campaignIds.Contains(a.CampaignId) && a.SubmittedAt >= cutoff)
            .GroupBy(a => new { a.SubmittedAt.Year, a.SubmittedAt.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .ToListAsync();

        var assessedByMonth = await _uow.Attempts.Query()
            .Where(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value) &&
                a.SubmittedAt.HasValue &&
                a.SubmittedAt!.Value >= cutoff &&
                (a.Status == AttemptStatus.Submitted ||
                 a.Status == AttemptStatus.AutoSubmitted))
            .GroupBy(a => new { a.SubmittedAt!.Value.Year, a.SubmittedAt!.Value.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .ToListAsync();

        var qualifiedByMonth = await _uow.Results.Query()
            .Where(r =>
                r.Attempt.CampaignId.HasValue &&
                campaignIds.Contains(r.Attempt.CampaignId!.Value) &&
                r.PassedThreshold &&
                r.CreatedAt >= cutoff)
            .GroupBy(r => new { r.CreatedAt.Year, r.CreatedAt.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .ToListAsync();

        var hiredByMonth = await _uow.StatusHistory.Query()
            .Where(h =>
                h.ToStatus == ApplicationStatus.Hired &&
                campaignIds.Contains(h.JobApplication.CampaignId) &&
                h.ChangedAt >= cutoff)
            .GroupBy(h => new { h.ChangedAt.Year, h.ChangedAt.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .ToListAsync();

        var result = new List<MonthlyTrendItemDto>();
        for (int m = 11; m >= 0; m--)
        {
            var date  = DateTime.UtcNow.AddMonths(-m);
            var y     = date.Year;
            var mo    = date.Month;
            var label = date.ToString("MMM");

            result.Add(new MonthlyTrendItemDto(
                label,
                appsByMonth    .FirstOrDefault(x => x.Year == y && x.Month == mo)?.Count ?? 0,
                assessedByMonth.FirstOrDefault(x => x.Year == y && x.Month == mo)?.Count ?? 0,
                qualifiedByMonth.FirstOrDefault(x => x.Year == y && x.Month == mo)?.Count ?? 0,
                hiredByMonth   .FirstOrDefault(x => x.Year == y && x.Month == mo)?.Count ?? 0));
        }
        return result;
    }

    // ── Extended metrics ──────────────────────────────────────────────────────
    public async Task<ExtendedMetricsDto> GetExtendedMetricsAsync(Guid companyId)
    {
        var campaignIds = await _uow.Campaigns.Query()
            .Where(c => c.CompanyId == companyId)
            .Select(c => c.Id)
            .ToListAsync();

        var scores = await _uow.Results.Query()
            .Where(r =>
                r.Attempt.CampaignId.HasValue &&
                campaignIds.Contains(r.Attempt.CampaignId!.Value))
            .Select(r => new { r.TechnicalScore, r.SoftSkillsScore })
            .ToListAsync();

        var avgTech = scores.Count == 0 ? 0m
            : Math.Round(scores.Average(r => r.TechnicalScore), 2);
        var avgSoft = scores.Count == 0 ? 0m
            : Math.Round(scores.Average(r => r.SoftSkillsScore), 2);

        var timePairs = await _uow.Attempts.Query()
            .Where(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value) &&
                a.SubmittedAt.HasValue &&
                (a.Status == AttemptStatus.Submitted ||
                 a.Status == AttemptStatus.AutoSubmitted))
            .Select(a => new { a.StartedAt, SubmittedAt = a.SubmittedAt!.Value })
            .ToListAsync();

        double? avgMinutes = timePairs.Count == 0 ? null
            : Math.Round(timePairs.Average(p => (p.SubmittedAt - p.StartedAt).TotalMinutes), 1);

        var totalAttempts = await _uow.Attempts.Query()
            .CountAsync(a =>
                a.CampaignId.HasValue &&
                campaignIds.Contains(a.CampaignId!.Value));

        var completedAttempts = timePairs.Count;

        var dropoffRate = totalAttempts == 0 ? 0m
            : Math.Round(100m * (totalAttempts - completedAttempts) / totalAttempts, 2);

        return new ExtendedMetricsDto(avgTech, avgSoft, avgMinutes, dropoffRate);
    }
}
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Analytics
{
    public record CampaignAnalyticsDto(
    Guid CampaignId,
    string CampaignTitle,
    int TotalApplicants,
    int TotalAttempts,
    decimal CompletionRate,
    decimal PassRate,
    decimal AverageScore,
    decimal IntegrityFlagRate
);
}

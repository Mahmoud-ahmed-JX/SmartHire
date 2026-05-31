using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Analytics
{
    public record HROverviewDto(
    int TotalCampaigns,
    int ActiveCampaigns,
    int TotalApplicants,
    decimal OverallPassRate,
    decimal OverallCompletionRate,
    decimal AverageOverallScore,
    double? AverageTimeToHireDays
);
}

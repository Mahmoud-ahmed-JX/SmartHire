using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Campaigns
{
    public record CampaignQueryDto(
string? Search, string? Location,
WorkMode? WorkMode, EmploymentType? EmploymentType,
int Page = 1, int PageSize = 10
);
}

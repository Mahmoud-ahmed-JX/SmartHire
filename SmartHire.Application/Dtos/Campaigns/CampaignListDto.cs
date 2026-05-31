using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Campaigns
{
    public record CampaignListDto(
Guid Id, string Title, string CompanyName,
EmploymentType EmploymentType, WorkMode WorkMode,
string? Location, decimal? SalaryMin, decimal? SalaryMax,
CampaignStatus Status, DateTime ApplicationDeadline,
int NumberOfPositions,
string? Department,
DateTime CreatedAt,
int TotalApplicants,
int QualifiedApplicants
);
}

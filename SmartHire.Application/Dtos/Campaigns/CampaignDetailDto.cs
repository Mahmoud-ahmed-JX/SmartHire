using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Campaigns
{
    public record CampaignDetailDto(
Guid Id, Guid CompanyId, string CompanyName,
string Title, string? Department,
EmploymentType EmploymentType, WorkMode WorkMode, string? Location,
decimal? SalaryMin, decimal? SalaryMax,
string Description, string? Responsibilities, string? Benefits,
int RequiredExperienceYears, string? EducationLevel,
DateTime ApplicationDeadline, int NumberOfPositions,
bool RequireAssessment, bool EnableAutomaticFiltering,
bool RequireCoverLetter, bool EnableBehavioralMonitoring,
CampaignStatus Status, DateTime CreatedAt,
List<CampaignSkillDto> RequiredSkills,
List<CampaignSkillDto> PreferredSkills
);
}

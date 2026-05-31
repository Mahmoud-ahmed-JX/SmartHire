using SmartHire.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Application.Dtos.Campaigns
{
    // SmartHire.Application/Dtos/Campaigns/CampaignDetailDto.cs
    public class CampaignDetailDto
    {
        public Guid Id { get; set; }
        public Guid CompanyId { get; set; }
        public string CompanyName { get; set; } = default!;
        public string Title { get; set; } = default!;
        public string? Department { get; set; }
        public EmploymentType EmploymentType { get; set; }
        public WorkMode WorkMode { get; set; }
        public string? Location { get; set; }
        public decimal? SalaryMin { get; set; }
        public decimal? SalaryMax { get; set; }
        public string Description { get; set; } = default!;
        public string? Responsibilities { get; set; }
        public string? Benefits { get; set; }
        public int RequiredExperienceYears { get; set; }
        public string? EducationLevel { get; set; }
        public DateTime ApplicationDeadline { get; set; }
        public int NumberOfPositions { get; set; }
        public bool RequireAssessment { get; set; }
        public bool EnableAutomaticFiltering { get; set; }
        public bool RequireCoverLetter { get; set; }
        public bool EnableBehavioralMonitoring { get; set; }
        public CampaignStatus Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public List<CampaignSkillDto> RequiredSkills { get; set; } = new();
        public List<CampaignSkillDto> PreferredSkills { get; set; } = new();

        public Guid? LinkedAssessmentId { get; set; }
        public string? LinkedAssessmentName { get; set; }
        public DateTime? LinkedAssessmentStartDate { get; set; }
        public DateTime? LinkedAssessmentEndDate { get; set; }
        public int? LinkedAssessmentAttemptsAllowed { get; set; }
        public int TotalApplicants { get; set; }
        public int QualifiedApplicants { get; set; }
        public int UnderReviewApplicants { get; set; }
        public int RejectedApplicants { get; set; }
    }
}



namespace SmartHire.Domain.Entities.Hiring
{
    public class HiringCampaign : BaseEntity, ISoftDelete
    {
        public Guid CompanyId { get; set; }
        public Guid CreatedByHRId { get; set; }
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
        public CampaignStatus Status { get; set; } = CampaignStatus.Draft;
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
        public Company Company { get; set; } = default!;
        public HRProfile CreatedByHR { get; set; } = default!;
        public ICollection<CampaignSkill> Skills { get; set; } = new List<CampaignSkill>();
        public ICollection<CampaignAssessment> LinkedAssessments { get; set; } = new List<CampaignAssessment>();
        public ICollection<JobApplication> Applications { get; set; } = new List<JobApplication>();
        public ThresholdRuleSet? ThresholdRuleSet { get; set; }
        public AntiCheatConfig? AntiCheatConfig { get; set; }
    }
}

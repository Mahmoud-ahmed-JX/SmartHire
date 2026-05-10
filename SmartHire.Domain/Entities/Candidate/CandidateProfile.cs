

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateProfile : BaseEntity
    {
        public Guid UserId { get; set; }
        public string FirstName { get; set; } = default!;
        public string LastName { get; set; } = default!;
        public string? Phone { get; set; }
        public string? Location { get; set; }
        public string? ProfessionalSummary { get; set; }
        public string? SkillLevel { get; set; }
        public string? GitHubUrl { get; set; }
        public string? PortfolioUrl { get; set; }
        // Navigation
        public ApplicationUser User { get; set; } = default!;
        public ICollection<CandidateSkill> Skills { get; set; } = new List<CandidateSkill>();
        public ICollection<CandidateDocument> Documents { get; set; } = new List<CandidateDocument>();
        public ICollection<CandidateEducation> Education { get; set; } = new List<CandidateEducation>();
        public ICollection<CandidateExperience> Experience { get; set; } = new List<CandidateExperience>();
        public ICollection<JobApplication> Applications { get; set; } = new List<JobApplication>();
        public CandidateSetting? Settings { get; set; }
        public ICollection<CandidateSkillGap> SkillGaps { get; set; } = new List<CandidateSkillGap>();
        public ICollection<CandidateProgressSnapshot> Progress { get; set; } = new List<CandidateProgressSnapshot>();
        public CandidateReadinessScore? ReadinessScore { get; set; }
    }
    // SmartHire.Domain/Entities/Candidate/CandidateSkill.cs
    
}

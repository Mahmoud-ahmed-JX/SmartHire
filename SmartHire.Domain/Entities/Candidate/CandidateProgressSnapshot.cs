

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateProgressSnapshot : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public Guid AttemptId { get; set; }
        public decimal OverallScore { get; set; }
        public decimal TechnicalScore { get; set; }
        public decimal SoftSkillsScore { get; set; }
        public DateTime RecordedAt { get; set; }
        public CandidateProfile CandidateProfile { get; set; } = default!;
        public AssessmentAttempt Attempt { get; set; } = default!;
    }
}

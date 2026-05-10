

namespace SmartHire.Domain.Entities.Behavioral
{
    public class BehavioralFlag : BaseEntity
    {
        public Guid AttemptId { get; set; }
        public Guid CandidateProfileId { get; set; }
        public Guid? CampaignId { get; set; }
        public string FlagType { get; set; } = default!;
        public SeverityLevel Severity { get; set; }
        public string Description { get; set; } = default!;
        public bool IsResolved { get; set; }
        public Guid? ResolvedByHRId { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public AssessmentAttempt Attempt { get; set; } = default!;
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }
}

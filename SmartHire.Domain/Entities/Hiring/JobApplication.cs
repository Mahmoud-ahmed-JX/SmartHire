



namespace SmartHire.Domain.Entities.Hiring
{
    public class JobApplication : BaseEntity
    {
        public Guid CampaignId { get; set; }
        public Guid CandidateProfileId { get; set; }
        public Guid? CVDocumentId { get; set; }
        public string? CoverLetterText { get; set; }
        public ApplicationStatus Status { get; set; } = ApplicationStatus.Submitted;
        public DateTime SubmittedAt { get; set; }
        public HiringCampaign Campaign { get; set; } = default!;
        public CandidateProfile CandidateProfile { get; set; } = default!;
        public CandidateDocument? CVDocument { get; set; }
        public ICollection<ApplicationStatusHistory> StatusHistory { get; set; } = new List<ApplicationStatusHistory>();
        public ICollection<AssessmentAttempt> Attempts { get; set; } = new List<AssessmentAttempt>();
        public CandidateRankingResult? RankingResult { get; set; }
    }
}

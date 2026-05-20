

namespace SmartHire.Domain.Entities.Filtering
{
    public class CandidateRankingResult : BaseEntity
    {
        public Guid CampaignId { get; set; }
        public Guid JobApplicationId { get; set; }
        public Guid CandidateProfileId { get; set; }
        public decimal OverallScore { get; set; }
        public decimal TechnicalScore { get; set; }
        public decimal SoftSkillsScore { get; set; }
        public decimal SkillMatchScore { get; set; }
        public decimal BehavioralRiskScore { get; set; }
        public decimal FinalScore { get; set; }
        public int FinalRank { get; set; }
        public IntegrityStatus IntegrityStatus { get; set; }
        public RecommendationStatus RecommendationStatus { get; set; }
        public DateTime GeneratedAt { get; set; }
        public HiringCampaign Campaign { get; set; } = default!;
        public JobApplication JobApplication { get; set; } = default!;
        public CandidateProfile CandidateProfile { get; set; } = default!;
    }

    //public class CandidateComparisonSnapshot : BaseEntity
    //{
    //    public Guid CampaignId { get; set; }
    //    public Guid CreatedByHRId { get; set; }
    //    public string CandidateIdsJson { get; set; } = default!;
    //}
}

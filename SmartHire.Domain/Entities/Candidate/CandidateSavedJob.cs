using SmartHire.Domain.Common;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Domain.Entities.Candidate
{
    public class CandidateSavedJob : BaseEntity
    {
        public Guid CandidateProfileId { get; set; }
        public Guid CampaignId { get; set; }
        public DateTime SavedAt { get; set; }

        // Navigation
        public CandidateProfile CandidateProfile { get; set; } = default!;
        public HiringCampaign Campaign { get; set; } = default!;
    }
}

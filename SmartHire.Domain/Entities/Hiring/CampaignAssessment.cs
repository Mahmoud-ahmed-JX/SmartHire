
namespace SmartHire.Domain.Entities.Hiring
{
    public class CampaignAssessment : BaseEntity
    {
        public Guid CampaignId { get; set; }
        public Guid AssessmentId { get; set; }
        public DateTime StartDateTime { get; set; }
        public DateTime EndDateTime { get; set; }
        public int AttemptsAllowed { get; set; } = 1;
        public bool IsActive { get; set; } = true;
        public HiringCampaign Campaign { get; set; } = default!;
        public Assessment Assessment { get; set; } = default!;
    }
}

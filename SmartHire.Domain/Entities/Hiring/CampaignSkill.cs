
namespace SmartHire.Domain.Entities.Hiring
{
    public class CampaignSkill : BaseEntity
    {
        public Guid CampaignId { get; set; }
        public string SkillName { get; set; } = default!;
        public bool IsRequired { get; set; } // false = preferred
        public HiringCampaign Campaign { get; set; } = default!;
    }
}

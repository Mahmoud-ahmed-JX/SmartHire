using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class CampaignSkillConfig : IEntityTypeConfiguration<CampaignSkill>
{
    public void Configure(EntityTypeBuilder<CampaignSkill> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.SkillName).IsRequired().HasMaxLength(100);
        b.HasIndex(x => new { x.CampaignId, x.IsRequired });
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CampaignSkillConfig : IEntityTypeConfiguration<CampaignSkill>
{
    public void Configure(EntityTypeBuilder<CampaignSkill> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.SkillName)
            .IsRequired()
            .HasMaxLength(100);

        b.HasIndex(x => new { x.CampaignId, x.IsRequired });

        b.HasQueryFilter(x => !x.Campaign.IsDeleted);

        b.HasOne(x => x.Campaign)
            .WithMany(x => x.Skills)
            .HasForeignKey(x => x.CampaignId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

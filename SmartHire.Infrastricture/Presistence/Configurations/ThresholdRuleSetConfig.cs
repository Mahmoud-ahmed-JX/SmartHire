using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Filtering;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class ThresholdRuleSetConfig : IEntityTypeConfiguration<ThresholdRuleSet>
{
    public void Configure(EntityTypeBuilder<ThresholdRuleSet> b)
    {
        b.HasKey(x => x.Id);

        b.HasIndex(x => x.CampaignId)
            .IsUnique();

        b.Property(x => x.MinimumOverallScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.MinimumTechnicalScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.MinimumSoftSkillsScore)
            .HasColumnType("decimal(5,2)");

        b.HasQueryFilter(x => !x.Campaign.IsDeleted);

        b.HasOne(x => x.Campaign)
            .WithOne(x => x.ThresholdRuleSet)
            .HasForeignKey<ThresholdRuleSet>(x => x.CampaignId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

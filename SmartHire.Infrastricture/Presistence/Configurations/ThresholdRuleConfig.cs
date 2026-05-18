using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Filtering;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class ThresholdRuleConfig : IEntityTypeConfiguration<ThresholdRule>
{
    public void Configure(EntityTypeBuilder<ThresholdRule> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.MinimumPercentage)
            .HasColumnType("decimal(5,2)");

        b.HasQueryFilter(x => !x.RuleSet.Campaign.IsDeleted);

        b.HasOne(x => x.RuleSet)
            .WithMany(x => x.Rules)
            .HasForeignKey(x => x.ThresholdRuleSetId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.Section)
            .WithMany()
            .HasForeignKey(x => x.AssessmentSectionId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

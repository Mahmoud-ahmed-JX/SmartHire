using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Behavioral;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class BehavioralFlagConfig : IEntityTypeConfiguration<BehavioralFlag>
{
    public void Configure(EntityTypeBuilder<BehavioralFlag> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.FlagType)
            .IsRequired()
            .HasMaxLength(100);

        b.Property(x => x.Description)
            .IsRequired()
            .HasMaxLength(2000);

        b.Property(x => x.Severity)
            .HasConversion<int>();

        b.HasIndex(x => new { x.AttemptId, x.IsResolved });
        b.HasIndex(x => new { x.CampaignId, x.IsResolved });

        b.HasQueryFilter(x => !x.Attempt.Assessment.IsDeleted);

        b.HasOne(x => x.Attempt)
            .WithMany()
            .HasForeignKey(x => x.AttemptId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.CandidateProfile)
            .WithMany()
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

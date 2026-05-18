using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateSkillGapConfig : IEntityTypeConfiguration<CandidateSkillGap>
{
    public void Configure(EntityTypeBuilder<CandidateSkillGap> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.SkillName)
            .IsRequired()
            .HasMaxLength(150);

        b.Property(x => x.CurrentScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.TargetScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.GapLevel)
            .HasConversion<int>();

        b.Property(x => x.RecommendationText)
            .IsRequired()
            .HasMaxLength(2000);

        b.HasIndex(x => new { x.CandidateProfileId, x.SkillName });

        b.HasOne(x => x.CandidateProfile)
            .WithMany(x => x.SkillGaps)
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

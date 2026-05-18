using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateProgressSnapshotConfig : IEntityTypeConfiguration<CandidateProgressSnapshot>
{
    public void Configure(EntityTypeBuilder<CandidateProgressSnapshot> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.OverallScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.TechnicalScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.SoftSkillsScore)
            .HasColumnType("decimal(5,2)");

        b.HasIndex(x => new { x.CandidateProfileId, x.RecordedAt });

        b.HasQueryFilter(x => !x.Attempt.Assessment.IsDeleted);

        b.HasOne(x => x.CandidateProfile)
            .WithMany(x => x.Progress)
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.Attempt)
            .WithMany()
            .HasForeignKey(x => x.AttemptId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

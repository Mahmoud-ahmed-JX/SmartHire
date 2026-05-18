using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AssessmentAttemptConfig : IEntityTypeConfiguration<AssessmentAttempt>
{
    public void Configure(EntityTypeBuilder<AssessmentAttempt> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Status)
            .HasConversion<int>();

        b.Property(x => x.Mode)
            .HasConversion<int>();

        b.Property(x => x.IntegrityStatus)
            .HasConversion<int>();

        b.Property(x => x.Percentage)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.TotalScore)
            .HasColumnType("decimal(7,2)");

        b.Property(x => x.TechnicalScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.SoftSkillsScore)
            .HasColumnType("decimal(5,2)");

        b.HasIndex(x => new { x.CandidateProfileId, x.Status });
        b.HasIndex(x => new { x.AssessmentId, x.CampaignId });

        b.HasQueryFilter(x => !x.Assessment.IsDeleted);

        b.HasOne(x => x.Assessment)
            .WithMany(x => x.Attempts)
            .HasForeignKey(x => x.AssessmentId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.CandidateProfile)
            .WithMany()
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.JobApplication)
            .WithMany(x => x.Attempts)
            .HasForeignKey(x => x.JobApplicationId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

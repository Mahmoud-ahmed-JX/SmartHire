using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AssessmentSectionResultConfig : IEntityTypeConfiguration<AssessmentSectionResult>
{
    public void Configure(EntityTypeBuilder<AssessmentSectionResult> b)
    {
        b.HasKey(x => x.Id);

        b.HasIndex(x => new { x.AttemptId, x.AssessmentSectionId })
            .IsUnique();

        b.Property(x => x.Score)
            .HasColumnType("decimal(7,2)");

        b.Property(x => x.MaxScore)
            .HasColumnType("decimal(7,2)");

        b.Property(x => x.Percentage)
            .HasColumnType("decimal(5,2)");

        b.HasQueryFilter(x => !x.Attempt.Assessment.IsDeleted && !x.Section.Assessment.IsDeleted);

        b.HasOne(x => x.Attempt)
            .WithMany(x => x.SectionResults)
            .HasForeignKey(x => x.AttemptId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.Section)
            .WithMany()
            .HasForeignKey(x => x.AssessmentSectionId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

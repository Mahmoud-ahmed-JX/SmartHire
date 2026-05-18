using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AssessmentResultConfig : IEntityTypeConfiguration<AssessmentResult>
{
    public void Configure(EntityTypeBuilder<AssessmentResult> b)
    {
        b.HasKey(x => x.Id);

        b.HasIndex(x => x.AttemptId)
            .IsUnique();

        b.Property(x => x.OverallScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.TechnicalScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.SoftSkillsScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.RecommendationStatus)
            .HasConversion<int>();

        b.HasQueryFilter(x => !x.Attempt.Assessment.IsDeleted);

        b.HasOne(x => x.Attempt)
            .WithOne(x => x.Result)
            .HasForeignKey<AssessmentResult>(x => x.AttemptId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

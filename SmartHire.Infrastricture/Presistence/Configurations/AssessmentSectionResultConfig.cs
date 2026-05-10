using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class AssessmentSectionResultConfig : IEntityTypeConfiguration<AssessmentSectionResult>
{
    public void Configure(EntityTypeBuilder<AssessmentSectionResult> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => new { x.AttemptId, x.AssessmentSectionId }).IsUnique();
        b.Property(x => x.Score).HasColumnType("decimal(7,2)");
        b.Property(x => x.MaxScore).HasColumnType("decimal(7,2)");
        b.Property(x => x.Percentage).HasColumnType("decimal(5,2)");
    }
}

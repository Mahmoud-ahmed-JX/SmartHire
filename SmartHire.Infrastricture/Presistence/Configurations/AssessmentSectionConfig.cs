using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class AssessmentSectionConfig : IEntityTypeConfiguration<AssessmentSection>
{
    public void Configure(EntityTypeBuilder<AssessmentSection> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.WeightPercentage).HasColumnType("decimal(5,2)");
        b.HasIndex(x => new { x.AssessmentId, x.OrderIndex });
    }
}

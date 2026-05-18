using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AssessmentSectionConfig : IEntityTypeConfiguration<AssessmentSection>
{
    public void Configure(EntityTypeBuilder<AssessmentSection> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Name)
            .IsRequired()
            .HasMaxLength(150);

        b.Property(x => x.Type)
            .HasConversion<int>();

        b.Property(x => x.Difficulty)
            .HasConversion<int>();

        b.Property(x => x.WeightPercentage)
            .HasColumnType("decimal(5,2)");

        b.HasIndex(x => new { x.AssessmentId, x.OrderIndex });

        b.HasQueryFilter(x => !x.Assessment.IsDeleted);

        b.HasOne(x => x.Assessment)
            .WithMany(x => x.Sections)
            .HasForeignKey(x => x.AssessmentId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

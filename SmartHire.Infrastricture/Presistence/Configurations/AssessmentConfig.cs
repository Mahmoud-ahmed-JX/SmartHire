using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AssessmentConfig : IEntityTypeConfiguration<Assessment>
{
    public void Configure(EntityTypeBuilder<Assessment> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Name)
            .IsRequired()
            .HasMaxLength(200);

        b.Property(x => x.Description)
            .HasMaxLength(1000);

        b.Property(x => x.Instructions)
            .HasMaxLength(2000);

        b.Property(x => x.Status)
            .HasConversion<int>();

        b.Property(x => x.Difficulty)
            .HasConversion<int>();

        b.HasQueryFilter(x => !x.IsDeleted);

        b.HasIndex(x => new { x.CompanyId, x.Status });

        b.HasOne(x => x.Company)
            .WithMany(x => x.Assessments)
            .HasForeignKey(x => x.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.CreatedBy)
            .WithMany()
            .HasForeignKey(x => x.CreatedByHRId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

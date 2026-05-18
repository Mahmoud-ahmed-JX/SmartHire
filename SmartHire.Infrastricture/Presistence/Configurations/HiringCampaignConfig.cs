using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class HiringCampaignConfig : IEntityTypeConfiguration<HiringCampaign>
{
    public void Configure(EntityTypeBuilder<HiringCampaign> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Title)
            .IsRequired()
            .HasMaxLength(200);

        b.Property(x => x.Department)
            .HasMaxLength(150);

        b.Property(x => x.Location)
            .HasMaxLength(150);

        b.Property(x => x.Description)
            .IsRequired();

        b.Property(x => x.EducationLevel)
            .HasMaxLength(150);

        b.Property(x => x.Status)
            .HasConversion<int>();

        b.Property(x => x.EmploymentType)
            .HasConversion<int>();

        b.Property(x => x.WorkMode)
            .HasConversion<int>();

        b.Property(x => x.SalaryMin)
            .HasColumnType("decimal(18,2)");

        b.Property(x => x.SalaryMax)
            .HasColumnType("decimal(18,2)");

        b.HasQueryFilter(x => !x.IsDeleted);

        b.HasIndex(x => new { x.CompanyId, x.Status });
        b.HasIndex(x => x.ApplicationDeadline);

        b.HasOne(x => x.Company)
            .WithMany(x => x.Campaigns)
            .HasForeignKey(x => x.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.CreatedByHR)
            .WithMany()
            .HasForeignKey(x => x.CreatedByHRId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

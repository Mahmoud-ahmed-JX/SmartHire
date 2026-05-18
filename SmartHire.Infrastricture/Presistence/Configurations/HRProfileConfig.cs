using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Companies;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class HRProfileConfig : IEntityTypeConfiguration<HRProfile>
{
    public void Configure(EntityTypeBuilder<HRProfile> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.FullName)
            .IsRequired()
            .HasMaxLength(100);

        b.Property(x => x.JobTitle)
            .HasMaxLength(100);

        b.HasIndex(x => x.UserId)
            .IsUnique();

        b.HasIndex(x => x.CompanyId);

        b.HasOne(x => x.Company)
            .WithMany(x => x.HRProfiles)
            .HasForeignKey(x => x.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

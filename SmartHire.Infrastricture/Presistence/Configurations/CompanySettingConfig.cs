using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Companies;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CompanySettingConfig : IEntityTypeConfiguration<CompanySetting>
{
    public void Configure(EntityTypeBuilder<CompanySetting> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.DefaultLanguage)
            .IsRequired()
            .HasMaxLength(20);

        b.Property(x => x.DefaultTimeZone)
            .IsRequired()
            .HasMaxLength(100);

        b.Property(x => x.EmailFromName)
            .HasMaxLength(150);

        b.Property(x => x.BrandingPrimaryColor)
            .HasMaxLength(30);

        b.HasIndex(x => x.CompanyId)
            .IsUnique();

        b.HasOne(x => x.Company)
            .WithOne(x => x.Settings)
            .HasForeignKey<CompanySetting>(x => x.CompanyId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

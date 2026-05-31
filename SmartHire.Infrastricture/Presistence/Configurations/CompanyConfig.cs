using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Companies;


namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CompanyConfig : IEntityTypeConfiguration<Company>
{
    public void Configure(EntityTypeBuilder<Company> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Name)
            .IsRequired()
            .HasMaxLength(200);

        b.Property(x => x.Industry)
            .IsRequired()
            .HasMaxLength(150);

        b.Property(x => x.CompanySize)
            .IsRequired()
            .HasMaxLength(50);

        b.Property(x => x.Website)
            .HasMaxLength(300);

        b.Property(x => x.Description)
            .HasMaxLength(2000);

        b.Property(x => x.ContactEmail)
            .HasMaxLength(254);

        b.Property(x => x.Address)
            .HasMaxLength(500);

        b.HasIndex(x => x.Name);

        b.HasOne(x => x.Logo)
            .WithMany()
            .HasForeignKey(x => x.LogoFileId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Files;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class StoredFileConfig : IEntityTypeConfiguration<StoredFile>
{
    public void Configure(EntityTypeBuilder<StoredFile> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.OriginalFileName)
            .IsRequired()
            .HasMaxLength(300);

        b.Property(x => x.StoredFileName)
            .IsRequired()
            .HasMaxLength(300);

        b.Property(x => x.FilePath)
            .IsRequired()
            .HasMaxLength(500);

        b.Property(x => x.ContentType)
            .IsRequired()
            .HasMaxLength(150);

        b.Property(x => x.OwnerType)
            .HasConversion<int>();

        b.HasIndex(x => x.StoredFileName)
            .IsUnique();

        b.HasIndex(x => new { x.UploadedByUserId, x.OwnerType });
    }
}

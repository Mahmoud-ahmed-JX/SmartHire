using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Files;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class StoredFileConfig : IEntityTypeConfiguration<StoredFile>
{
    public void Configure(EntityTypeBuilder<StoredFile> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.StoredFileName).IsRequired().HasMaxLength(300);
        b.Property(x => x.FilePath).IsRequired().HasMaxLength(500);
        b.HasIndex(x => x.StoredFileName).IsUnique();
    }
}

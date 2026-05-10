using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Files;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class PdfExtractionJobConfig : IEntityTypeConfiguration<PdfExtractionJob>
{
    public void Configure(EntityTypeBuilder<PdfExtractionJob> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.ExtractedText).HasColumnType("nvarchar(max)");
        b.HasIndex(x => new { x.CompanyId, x.Status });
    }
}

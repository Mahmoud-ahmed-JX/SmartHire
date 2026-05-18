using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Files;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class PdfExtractionJobConfig : IEntityTypeConfiguration<PdfExtractionJob>
{
    public void Configure(EntityTypeBuilder<PdfExtractionJob> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Status)
            .HasConversion<int>();

        b.Property(x => x.ExtractedText)
            .HasColumnType("nvarchar(max)");

        b.Property(x => x.ErrorMessage)
            .HasMaxLength(2000);

        b.HasIndex(x => new { x.CompanyId, x.Status });

        b.HasOne(x => x.UploadedFile)
            .WithMany()
            .HasForeignKey(x => x.UploadedFileId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Files;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class ExtractedQuestionDraftConfig : IEntityTypeConfiguration<ExtractedQuestionDraft>
{
    public void Configure(EntityTypeBuilder<ExtractedQuestionDraft> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.SuggestedOptionsJson).HasColumnType("nvarchar(max)");
        b.HasIndex(x => x.PdfExtractionJobId);
    }
}

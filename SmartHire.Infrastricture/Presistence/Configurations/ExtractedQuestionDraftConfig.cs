using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Files;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class ExtractedQuestionDraftConfig : IEntityTypeConfiguration<ExtractedQuestionDraft>
{
    public void Configure(EntityTypeBuilder<ExtractedQuestionDraft> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.QuestionText)
            .IsRequired()
            .HasColumnType("nvarchar(max)");

        b.Property(x => x.QuestionType)
            .HasConversion<int>();

        b.Property(x => x.Difficulty)
            .HasConversion<int>();

        b.Property(x => x.Category)
            .HasConversion<int>();

        b.Property(x => x.SuggestedOptionsJson)
            .HasColumnType("nvarchar(max)");

        b.Property(x => x.SuggestedCorrectAnswer)
            .HasMaxLength(100);

        b.HasIndex(x => new { x.PdfExtractionJobId, x.IsSelected });

        b.HasOne(x => x.Job)
            .WithMany(x => x.Drafts)
            .HasForeignKey(x => x.PdfExtractionJobId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

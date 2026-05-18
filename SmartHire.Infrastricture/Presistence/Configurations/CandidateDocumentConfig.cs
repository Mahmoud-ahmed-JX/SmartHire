using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateDocumentConfig : IEntityTypeConfiguration<CandidateDocument>
{
    public void Configure(EntityTypeBuilder<CandidateDocument> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.DocumentType)
            .HasConversion<int>();

        b.HasQueryFilter(x => !x.IsDeleted);

        b.HasIndex(x => new { x.CandidateProfileId, x.IsDefault });

        b.HasOne(x => x.CandidateProfile)
            .WithMany(x => x.Documents)
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.StoredFile)
            .WithMany()
            .HasForeignKey(x => x.StoredFileId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

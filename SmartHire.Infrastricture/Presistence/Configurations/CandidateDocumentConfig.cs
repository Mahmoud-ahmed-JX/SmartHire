using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class CandidateDocumentConfig : IEntityTypeConfiguration<CandidateDocument>
{
    public void Configure(EntityTypeBuilder<CandidateDocument> b)
    {
        b.HasKey(x => x.Id);
        b.HasQueryFilter(x => !x.IsDeleted);
        b.HasIndex(x => new { x.CandidateProfileId, x.IsDefault });
    }
}

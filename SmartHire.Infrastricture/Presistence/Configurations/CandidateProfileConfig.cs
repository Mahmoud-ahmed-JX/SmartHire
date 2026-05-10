using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class CandidateProfileConfig : IEntityTypeConfiguration<CandidateProfile>
{
    public void Configure(EntityTypeBuilder<CandidateProfile> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.FirstName).IsRequired().HasMaxLength(80);
        b.Property(x => x.LastName).IsRequired().HasMaxLength(80);
        b.Property(x => x.GitHubUrl).HasMaxLength(300);
        b.Property(x => x.PortfolioUrl).HasMaxLength(300);
        b.HasIndex(x => x.UserId).IsUnique();
    }
}

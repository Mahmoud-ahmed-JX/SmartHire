using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateProfileConfig : IEntityTypeConfiguration<CandidateProfile>
{
    public void Configure(EntityTypeBuilder<CandidateProfile> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.FirstName)
            .IsRequired()
            .HasMaxLength(80);

        b.Property(x => x.LastName)
            .IsRequired()
            .HasMaxLength(80);

        b.Property(x => x.Phone)
            .HasMaxLength(30);

        b.Property(x => x.Location)
            .HasMaxLength(150);

        b.Property(x => x.SkillLevel)
            .HasMaxLength(50);

        b.Property(x => x.GitHubUrl)
            .HasMaxLength(300);

        b.Property(x => x.PortfolioUrl)
            .HasMaxLength(300);

        b.HasIndex(x => x.UserId)
            .IsUnique();
    }
}

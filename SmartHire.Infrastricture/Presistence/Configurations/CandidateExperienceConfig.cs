using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateExperienceConfig : IEntityTypeConfiguration<CandidateExperience>
{
    public void Configure(EntityTypeBuilder<CandidateExperience> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Company)
            .IsRequired()
            .HasMaxLength(200);

        b.Property(x => x.Position)
            .IsRequired()
            .HasMaxLength(150);

        b.Property(x => x.Description)
            .HasMaxLength(1000);

        b.HasIndex(x => new { x.CandidateProfileId, x.StartDate });

        b.HasOne(x => x.CandidateProfile)
            .WithMany(x => x.Experience)
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

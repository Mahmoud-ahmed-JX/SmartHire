using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateEducationConfig : IEntityTypeConfiguration<CandidateEducation>
{
    public void Configure(EntityTypeBuilder<CandidateEducation> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Institution)
            .IsRequired()
            .HasMaxLength(200);

        b.Property(x => x.Degree)
            .IsRequired()
            .HasMaxLength(150);

        b.Property(x => x.FieldOfStudy)
            .HasMaxLength(150);

        b.Property(x => x.Description)
            .HasMaxLength(1000);

        b.HasIndex(x => new { x.CandidateProfileId, x.StartDate });

        b.HasOne(x => x.CandidateProfile)
            .WithMany(x => x.Education)
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

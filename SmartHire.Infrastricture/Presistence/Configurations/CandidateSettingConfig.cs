using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateSettingConfig : IEntityTypeConfiguration<CandidateSetting>
{
    public void Configure(EntityTypeBuilder<CandidateSetting> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Language)
            .IsRequired()
            .HasMaxLength(20);

        b.Property(x => x.TimeZone)
            .IsRequired()
            .HasMaxLength(100);

        b.Property(x => x.DateFormat)
            .IsRequired()
            .HasMaxLength(30);

        b.HasIndex(x => x.CandidateProfileId)
            .IsUnique();

        b.HasOne(x => x.CandidateProfile)
            .WithOne(x => x.Settings)
            .HasForeignKey<CandidateSetting>(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

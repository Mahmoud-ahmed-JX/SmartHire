using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateSkillConfig : IEntityTypeConfiguration<CandidateSkill>
{
    public void Configure(EntityTypeBuilder<CandidateSkill> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.SkillName)
            .IsRequired()
            .HasMaxLength(100);

        b.Property(x => x.Level)
            .HasMaxLength(50);

        b.HasIndex(x => new { x.CandidateProfileId, x.SkillName });

        b.HasOne(x => x.CandidateProfile)
            .WithMany(x => x.Skills)
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

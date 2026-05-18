using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateRecommendationConfig : IEntityTypeConfiguration<CandidateRecommendation>
{
    public void Configure(EntityTypeBuilder<CandidateRecommendation> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Title)
            .IsRequired()
            .HasMaxLength(200);

        b.Property(x => x.Body)
            .IsRequired()
            .HasMaxLength(2000);

        b.Property(x => x.RelatedSkill)
            .HasMaxLength(150);

        b.HasIndex(x => new { x.CandidateProfileId, x.IsDismissed, x.Priority });

        b.HasOne(x => x.CandidateProfile)
            .WithMany()
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

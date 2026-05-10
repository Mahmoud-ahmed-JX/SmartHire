using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class AssessmentAttemptConfig : IEntityTypeConfiguration<AssessmentAttempt>
{
    public void Configure(EntityTypeBuilder<AssessmentAttempt> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.Percentage).HasColumnType("decimal(5,2)");
        b.Property(x => x.TotalScore).HasColumnType("decimal(7,2)");
        b.Property(x => x.TechnicalScore).HasColumnType("decimal(5,2)");
        b.Property(x => x.SoftSkillsScore).HasColumnType("decimal(5,2)");
        b.HasIndex(x => new { x.CandidateProfileId, x.Status });
        b.HasIndex(x => new { x.CampaignId, x.Status });
    }
}

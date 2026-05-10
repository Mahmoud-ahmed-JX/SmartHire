using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class CandidateReadinessScoreConfig : IEntityTypeConfiguration<CandidateReadinessScore>
{
    public void Configure(EntityTypeBuilder<CandidateReadinessScore> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => x.CandidateProfileId).IsUnique();
        b.Property(x => x.OverallReadinessPercentage).HasColumnType("decimal(5,2)");
        b.Property(x => x.TechnicalReadiness).HasColumnType("decimal(5,2)");
        b.Property(x => x.SoftSkillsReadiness).HasColumnType("decimal(5,2)");
        b.Property(x => x.ConsistencyScore).HasColumnType("decimal(5,2)");
        b.Property(x => x.CompletionScore).HasColumnType("decimal(5,2)");
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Filtering;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class CandidateRankingResultConfig : IEntityTypeConfiguration<CandidateRankingResult>
{
    public void Configure(EntityTypeBuilder<CandidateRankingResult> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.FinalScore).HasColumnType("decimal(5,2)");
        b.Property(x => x.OverallScore).HasColumnType("decimal(5,2)");
        b.Property(x => x.TechnicalScore).HasColumnType("decimal(5,2)");
        b.Property(x => x.SoftSkillsScore).HasColumnType("decimal(5,2)");
        b.Property(x => x.SkillMatchScore).HasColumnType("decimal(5,2)");
        b.Property(x => x.BehavioralRiskScore).HasColumnType("decimal(5,2)");
        b.HasIndex(x => new { x.CampaignId, x.FinalRank });
    }
}

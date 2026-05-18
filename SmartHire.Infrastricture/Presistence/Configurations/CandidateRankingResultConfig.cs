using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Filtering;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateRankingResultConfig : IEntityTypeConfiguration<CandidateRankingResult>
{
    public void Configure(EntityTypeBuilder<CandidateRankingResult> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.OverallScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.TechnicalScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.SoftSkillsScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.SkillMatchScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.BehavioralRiskScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.FinalScore)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.RecommendationStatus)
            .HasConversion<int>();

        b.HasIndex(x => new { x.CampaignId, x.FinalRank });
        b.HasIndex(x => x.JobApplicationId).IsUnique();

        b.HasQueryFilter(x => !x.Campaign.IsDeleted);

        b.HasOne(x => x.Campaign)
            .WithMany()
            .HasForeignKey(x => x.CampaignId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.JobApplication)
            .WithOne(x => x.RankingResult)
            .HasForeignKey<CandidateRankingResult>(x => x.JobApplicationId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.CandidateProfile)
            .WithMany()
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

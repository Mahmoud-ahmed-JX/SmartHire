using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Behavioral;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AntiCheatConfigConfig : IEntityTypeConfiguration<AntiCheatConfig>
{
    public void Configure(EntityTypeBuilder<AntiCheatConfig> b)
    {
        b.HasKey(x => x.Id);

        b.HasIndex(x => x.AssessmentId)
            .IsUnique()
            .HasFilter("[AssessmentId] IS NOT NULL");

        b.HasIndex(x => x.CampaignId)
            .IsUnique()
            .HasFilter("[CampaignId] IS NOT NULL");

        b.HasOne(x => x.Assessment)
            .WithOne(x => x.AntiCheatConfig)
            .HasForeignKey<AntiCheatConfig>(x => x.AssessmentId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.Campaign)
            .WithOne(x => x.AntiCheatConfig)
            .HasForeignKey<AntiCheatConfig>(x => x.CampaignId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

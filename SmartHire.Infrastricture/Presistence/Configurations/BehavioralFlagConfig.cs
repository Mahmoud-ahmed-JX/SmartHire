using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Behavioral;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class BehavioralFlagConfig : IEntityTypeConfiguration<BehavioralFlag>
{
    public void Configure(EntityTypeBuilder<BehavioralFlag> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => new { x.AttemptId, x.IsResolved });
        b.HasIndex(x => new { x.CampaignId, x.IsResolved });
    }
}

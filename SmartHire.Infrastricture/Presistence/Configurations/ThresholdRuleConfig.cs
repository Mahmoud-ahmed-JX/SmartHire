using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Filtering;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class ThresholdRuleConfig : IEntityTypeConfiguration<ThresholdRule>
{
    public void Configure(EntityTypeBuilder<ThresholdRule> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.MinimumPercentage).HasColumnType("decimal(5,2)");
    }
}

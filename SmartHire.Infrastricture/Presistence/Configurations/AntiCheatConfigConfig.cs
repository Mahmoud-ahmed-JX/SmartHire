using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Behavioral;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class AntiCheatConfigConfig : IEntityTypeConfiguration<AntiCheatConfig>
{
    public void Configure(EntityTypeBuilder<AntiCheatConfig> b)
    {
        b.HasKey(x => x.Id);
    }
}

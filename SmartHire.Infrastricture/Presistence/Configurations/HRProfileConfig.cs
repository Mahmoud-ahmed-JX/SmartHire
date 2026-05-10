using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Companies;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class HRProfileConfig : IEntityTypeConfiguration<HRProfile>
{
    public void Configure(EntityTypeBuilder<HRProfile> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => x.UserId).IsUnique();
        b.HasIndex(x => x.CompanyId);
    }
}

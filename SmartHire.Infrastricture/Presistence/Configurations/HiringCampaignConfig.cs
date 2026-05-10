using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class HiringCampaignConfig : IEntityTypeConfiguration<HiringCampaign>
{
    public void Configure(EntityTypeBuilder<HiringCampaign> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.Title).IsRequired().HasMaxLength(200);
        b.Property(x => x.SalaryMin).HasColumnType("decimal(18,2)");
        b.Property(x => x.SalaryMax).HasColumnType("decimal(18,2)");
        b.HasQueryFilter(x => !x.IsDeleted);
        b.HasIndex(x => new { x.CompanyId, x.Status });
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class ApplicationStatusHistoryConfig : IEntityTypeConfiguration<ApplicationStatusHistory>
{
    public void Configure(EntityTypeBuilder<ApplicationStatusHistory> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => x.JobApplicationId);
    }
}

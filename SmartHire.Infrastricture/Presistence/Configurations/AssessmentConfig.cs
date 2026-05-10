using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class AssessmentConfig : IEntityTypeConfiguration<Assessment>
{
    public void Configure(EntityTypeBuilder<Assessment> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.Name).IsRequired().HasMaxLength(200);
        b.HasQueryFilter(x => !x.IsDeleted);
        b.HasIndex(x => new { x.CompanyId, x.Status });
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Behavioral;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class AssessmentBehaviorEventConfig : IEntityTypeConfiguration<AssessmentBehaviorEvent>
{
    public void Configure(EntityTypeBuilder<AssessmentBehaviorEvent> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => new { x.AttemptId, x.OccurredAt });
    }
}

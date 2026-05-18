using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Behavioral;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AssessmentBehaviorEventConfig : IEntityTypeConfiguration<AssessmentBehaviorEvent>
{
    public void Configure(EntityTypeBuilder<AssessmentBehaviorEvent> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.EventType)
            .HasConversion<int>();

        b.Property(x => x.Severity)
            .HasConversion<int>();

        b.Property(x => x.MetadataJson)
            .HasColumnType("nvarchar(max)");

        b.HasIndex(x => new { x.AttemptId, x.OccurredAt });

        b.HasQueryFilter(x => !x.Attempt.Assessment.IsDeleted);

        b.HasOne(x => x.Attempt)
            .WithMany(x => x.BehaviorEvents)
            .HasForeignKey(x => x.AttemptId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

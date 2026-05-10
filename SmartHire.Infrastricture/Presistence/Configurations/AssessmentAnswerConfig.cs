using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class AssessmentAnswerConfig : IEntityTypeConfiguration<AssessmentAnswer>
{
    public void Configure(EntityTypeBuilder<AssessmentAnswer> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.ScoreAwarded).HasColumnType("decimal(5,2)");
        b.HasIndex(x => new { x.AttemptId, x.QuestionId }).IsUnique();
    }
}

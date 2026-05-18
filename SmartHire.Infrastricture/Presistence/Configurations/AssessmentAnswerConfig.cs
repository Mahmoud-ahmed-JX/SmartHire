using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AssessmentAnswerConfig : IEntityTypeConfiguration<AssessmentAnswer>
{
    public void Configure(EntityTypeBuilder<AssessmentAnswer> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.ScoreAwarded)
            .HasColumnType("decimal(5,2)");

        b.Property(x => x.TextAnswer)
            .HasColumnType("nvarchar(max)");

        b.HasIndex(x => new { x.AttemptId, x.QuestionId })
            .IsUnique();

        b.HasQueryFilter(x => !x.Attempt.Assessment.IsDeleted && !x.Question.IsDeleted);

        b.HasOne(x => x.Attempt)
            .WithMany(x => x.Answers)
            .HasForeignKey(x => x.AttemptId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.Question)
            .WithMany()
            .HasForeignKey(x => x.QuestionId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.SelectedOption)
            .WithMany()
            .HasForeignKey(x => x.SelectedOptionId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

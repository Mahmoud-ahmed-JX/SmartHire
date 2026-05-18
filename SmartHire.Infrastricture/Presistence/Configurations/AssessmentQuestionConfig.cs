using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class AssessmentQuestionConfig : IEntityTypeConfiguration<AssessmentQuestion>
{
    public void Configure(EntityTypeBuilder<AssessmentQuestion> b)
    {
        b.HasKey(x => x.Id);

        b.HasIndex(x => new { x.AssessmentSectionId, x.QuestionId })
            .IsUnique();

        b.HasIndex(x => new { x.AssessmentSectionId, x.OrderIndex });

        b.HasQueryFilter(x => !x.Section.Assessment.IsDeleted && !x.Question.IsDeleted);

        b.HasOne(x => x.Section)
            .WithMany(x => x.AssessmentQuestions)
            .HasForeignKey(x => x.AssessmentSectionId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.Question)
            .WithMany(x => x.AssessmentQuestions)
            .HasForeignKey(x => x.QuestionId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class AssessmentQuestionConfig : IEntityTypeConfiguration<AssessmentQuestion>
{
    public void Configure(EntityTypeBuilder<AssessmentQuestion> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => new { x.AssessmentSectionId, x.QuestionId }).IsUnique();
        b.HasIndex(x => new { x.AssessmentSectionId, x.OrderIndex });
    }
}

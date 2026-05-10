using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class QuestionConfig : IEntityTypeConfiguration<Question>
{
    public void Configure(EntityTypeBuilder<Question> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.Text).IsRequired().HasColumnType("nvarchar(max)");
        b.HasQueryFilter(x => !x.IsDeleted);
        b.HasIndex(x => new { x.CompanyId, x.Topic, x.Category, x.Difficulty });
    }
}

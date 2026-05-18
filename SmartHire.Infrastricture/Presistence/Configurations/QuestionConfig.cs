using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Assessments;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class QuestionConfig : IEntityTypeConfiguration<Question>
{
    public void Configure(EntityTypeBuilder<Question> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Text)
            .IsRequired()
            .HasColumnType("nvarchar(max)");

        b.Property(x => x.Type)
            .HasConversion<int>();

        b.Property(x => x.Category)
            .HasConversion<int>();

        b.Property(x => x.Difficulty)
            .HasConversion<int>();

        b.Property(x => x.Topic)
            .HasMaxLength(150);

        b.Property(x => x.ImageUrl)
            .HasMaxLength(500);

        b.Property(x => x.Explanation)
            .HasMaxLength(2000);

        b.HasIndex(x => new { x.CompanyId, x.Topic, x.Category, x.Difficulty });

        b.HasQueryFilter(x => !x.IsDeleted);

        b.HasOne(x => x.Company)
            .WithMany(x => x.Questions)
            .HasForeignKey(x => x.CompanyId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

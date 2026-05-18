using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class ApplicationStatusHistoryConfig : IEntityTypeConfiguration<ApplicationStatusHistory>
{
    public void Configure(EntityTypeBuilder<ApplicationStatusHistory> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.FromStatus)
            .HasConversion<int>();

        b.Property(x => x.ToStatus)
            .HasConversion<int>();

        b.Property(x => x.Reason)
            .HasMaxLength(1000);

        b.HasIndex(x => new { x.JobApplicationId, x.ChangedAt });

        b.HasQueryFilter(x => !x.JobApplication.Campaign.IsDeleted);

        b.HasOne(x => x.JobApplication)
            .WithMany(x => x.StatusHistory)
            .HasForeignKey(x => x.JobApplicationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

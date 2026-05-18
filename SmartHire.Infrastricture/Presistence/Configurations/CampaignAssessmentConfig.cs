using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CampaignAssessmentConfig : IEntityTypeConfiguration<CampaignAssessment>
{
    public void Configure(EntityTypeBuilder<CampaignAssessment> b)
    {
        b.HasKey(x => x.Id);

        b.HasIndex(x => new { x.CampaignId, x.AssessmentId })
            .IsUnique();

        b.HasQueryFilter(x => !x.Campaign.IsDeleted && !x.Assessment.IsDeleted);

        b.HasOne(x => x.Campaign)
            .WithMany(x => x.LinkedAssessments)
            .HasForeignKey(x => x.CampaignId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.Assessment)
            .WithMany(x => x.CampaignLinks)
            .HasForeignKey(x => x.AssessmentId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class CampaignAssessmentConfig : IEntityTypeConfiguration<CampaignAssessment>
{
    public void Configure(EntityTypeBuilder<CampaignAssessment> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => new { x.CampaignId, x.AssessmentId }).IsUnique();
    }
}

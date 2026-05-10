using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class JobApplicationConfig : IEntityTypeConfiguration<JobApplication>
{
    public void Configure(EntityTypeBuilder<JobApplication> b)
    {
        b.HasKey(x => x.Id);
        b.HasIndex(x => new { x.CampaignId, x.CandidateProfileId }).IsUnique();
        b.HasIndex(x => new { x.CampaignId, x.Status });
    }
}

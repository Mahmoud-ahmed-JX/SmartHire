using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Hiring;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class JobApplicationConfig : IEntityTypeConfiguration<JobApplication>
{
    public void Configure(EntityTypeBuilder<JobApplication> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.Status)
            .HasConversion<int>();

        b.Property(x => x.CoverLetterText)
            .HasMaxLength(4000);

        b.HasIndex(x => new { x.CampaignId, x.CandidateProfileId })
            .IsUnique();

        b.HasIndex(x => new { x.CampaignId, x.Status });

        b.HasQueryFilter(x => !x.Campaign.IsDeleted);

        b.HasOne(x => x.Campaign)
            .WithMany(x => x.Applications)
            .HasForeignKey(x => x.CampaignId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.CandidateProfile)
            .WithMany(x => x.Applications)
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.CVDocument)
            .WithMany()
            .HasForeignKey(x => x.CVDocumentId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

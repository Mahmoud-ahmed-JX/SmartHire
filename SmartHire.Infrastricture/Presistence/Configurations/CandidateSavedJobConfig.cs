using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class CandidateSavedJobConfig : IEntityTypeConfiguration<CandidateSavedJob>
{
    public void Configure(EntityTypeBuilder<CandidateSavedJob> b)
    {
        b.HasKey(x => x.Id);

        // A candidate cannot save the same campaign twice.
        b.HasIndex(x => new { x.CandidateProfileId, x.CampaignId })
            .IsUnique();

        // Saved jobs pointing to a soft-deleted campaign are hidden, matching
        // the filter on JobApplication so the required Campaign relationship
        // is never resolved to a filtered-out row.
        b.HasQueryFilter(x => !x.Campaign.IsDeleted);

        b.HasOne(x => x.CandidateProfile)
            .WithMany()
            .HasForeignKey(x => x.CandidateProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasOne(x => x.Campaign)
            .WithMany()
            .HasForeignKey(x => x.CampaignId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

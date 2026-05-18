using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Companies;
using SmartHire.Domain.Entities.Identity;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class ApplicationUserConfig : IEntityTypeConfiguration<ApplicationUser>
{
    public void Configure(EntityTypeBuilder<ApplicationUser> b)
    {
        b.Property(x => x.FullName)
            .IsRequired()
            .HasMaxLength(100);

        b.Property(x => x.IsActive)
            .HasDefaultValue(true);

        b.HasOne(x => x.CandidateProfile)
            .WithOne(x => x.User)
            .HasForeignKey<CandidateProfile>(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(x => x.HRProfile)
            .WithOne(x => x.User)
            .HasForeignKey<HRProfile>(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

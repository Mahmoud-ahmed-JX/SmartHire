using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Candidate;

namespace SmartHire.Infrastructure.Persistence.Configurations;

public class CandidateSkillGapConfig : IEntityTypeConfiguration<CandidateSkillGap>
{
    public void Configure(EntityTypeBuilder<CandidateSkillGap> b)
    {
        b.HasKey(x => x.Id);
        b.Property(x => x.CurrentScore).HasColumnType("decimal(5,2)");
        b.Property(x => x.TargetScore).HasColumnType("decimal(5,2)");
    }
}

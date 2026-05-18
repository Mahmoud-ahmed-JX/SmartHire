using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartHire.Domain.Entities.Identity;

namespace SmartHire.Infrastricture.Presistence.Configurations;

public class RefreshTokenConfig : IEntityTypeConfiguration<RefreshToken>
{
    public void Configure(EntityTypeBuilder<RefreshToken> b)
    {
        b.HasKey(x => x.Id);

        b.Property(x => x.TokenHash)
            .IsRequired()
            .HasMaxLength(512);

        b.Property(x => x.ReplacedByTokenHash)
            .HasMaxLength(512);

        b.Property(x => x.CreatedByIp)
            .HasMaxLength(100);

        b.HasIndex(x => x.TokenHash)
            .IsUnique();

        b.HasIndex(x => new { x.UserId, x.RevokedAt });

        b.HasOne(x => x.User)
            .WithMany(x => x.RefreshTokens)
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

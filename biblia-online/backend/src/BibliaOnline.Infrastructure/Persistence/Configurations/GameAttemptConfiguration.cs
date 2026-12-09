using BibliaOnline.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BibliaOnline.Infrastructure.Persistence.Configurations;

public class GameAttemptConfiguration : IEntityTypeConfiguration<GameAttempt>
{
    public void Configure(EntityTypeBuilder<GameAttempt> b)
    {
        b.ToTable("game_attempts");
        b.HasKey(x => x.Id);
        b.Property(x => x.Game).HasMaxLength(32).IsRequired();
        b.HasIndex(x => new { x.UserId, x.Game });
        b.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
    }
}

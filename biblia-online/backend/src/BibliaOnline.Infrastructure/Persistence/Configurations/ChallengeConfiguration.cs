using BibliaOnline.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace BibliaOnline.Infrastructure.Persistence.Configurations;

public class ChallengeConfiguration : IEntityTypeConfiguration<Challenge>
{
    public void Configure(EntityTypeBuilder<Challenge> b)
    {
        b.ToTable("challenges");
        b.HasKey(x => x.Id);
        b.Property(x => x.Code).HasMaxLength(16).IsRequired();
        b.HasIndex(x => x.Code).IsUnique();
        b.Property(x => x.Title).HasMaxLength(80).IsRequired();
        b.Property(x => x.QuestionsJson).IsRequired();
        b.HasIndex(x => x.CreatorUserId);
        b.HasOne(x => x.Creator).WithMany().HasForeignKey(x => x.CreatorUserId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.BibleVersion).WithMany().HasForeignKey(x => x.BibleVersionId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class ChallengeEntryConfiguration : IEntityTypeConfiguration<ChallengeEntry>
{
    public void Configure(EntityTypeBuilder<ChallengeEntry> b)
    {
        b.ToTable("challenge_entries");
        b.HasKey(x => x.Id);
        // Uma participação por pessoa: o índice único também resolve dois envios simultâneos.
        b.HasIndex(x => new { x.ChallengeId, x.UserId }).IsUnique();
        b.HasIndex(x => x.UserId);
        b.HasOne(x => x.Challenge).WithMany(x => x.Entries).HasForeignKey(x => x.ChallengeId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
    }
}

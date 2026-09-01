using BibliaOnline.Application.Abstractions;
using BibliaOnline.Infrastructure.Persistence;
using BibliaOnline.Infrastructure.Search;
using Meilisearch;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BibliaOnline.Infrastructure.Services;

public sealed class IndexingService(
    AppDbContext db,
    IOptions<MeilisearchOptions> options,
    ILogger<IndexingService> log) : IIndexingService
{
    private readonly MeilisearchOptions _opt = options.Value;

    public async Task EnsureSearchInfrastructureAsync(CancellationToken ct = default)
    {
        var client = new MeilisearchClient(_opt.Url, _opt.ApiKey);

        try
        {
            await client.CreateIndexAsync(_opt.VersesIndex, "id", ct);
        }
        catch (MeilisearchApiError ex) when (ex.Message.Contains("already exists", StringComparison.OrdinalIgnoreCase))
        {
            // índice já criado
        }
        catch (MeilisearchApiError ex) when (ex.Code == "index_already_exists")
        {
        }

        var index = client.Index(_opt.VersesIndex);
        var settings = new Settings
        {
            SearchableAttributes = new[] { "text", "bookTitle", "bookSlug", "versionCode" },
            FilterableAttributes = new[] { "bibleVersionId", "bookSlug", "languageCode", "versionCode", "chapterNumber", "verseNumber" },
            SortableAttributes = new[] { "chapterNumber", "verseNumber" },
            RankingRules = new[] { "words", "typo", "proximity", "attribute", "sort", "exactness" }
        };
        await index.UpdateSettingsAsync(settings, ct);
    }

    public async Task ReindexAllVersesAsync(CancellationToken ct = default)
    {
        await EnsureSearchInfrastructureAsync(ct);

        var client = new MeilisearchClient(_opt.Url, _opt.ApiKey);
        var index = client.Index(_opt.VersesIndex);

        await index.DeleteAllDocumentsAsync(ct);

        const int batch = 2000;
        var total = 0;

        for (var offset = 0; ; offset += batch)
        {
            var chunk = await db.Verses.AsNoTracking()
                .Where(v => v.BibleVersion.IsActive)
                .OrderBy(v => v.BibleVersionId)
                .ThenBy(v => v.Book.CanonicalNumber)
                .ThenBy(v => v.ChapterNumber)
                .ThenBy(v => v.VerseNumber)
                .Skip(offset)
                .Take(batch)
                .Select(v => new VerseDocument
                {
                    Id = v.Id.ToString(),
                    BibleVersionId = v.BibleVersionId.ToString(),
                    VersionCode = v.BibleVersion.Code,
                    LanguageCode = v.BibleVersion.Language.Code,
                    BookId = v.BookId.ToString(),
                    BookSlug = v.Book.Slug,
                    BookTitle = v.BibleVersion.BookTitles.Where(t => t.BookId == v.BookId).Select(t => t.Title).FirstOrDefault() ?? v.Book.Slug,
                    ChapterNumber = v.ChapterNumber,
                    VerseNumber = v.VerseNumber,
                    Text = v.Text
                })
                .ToListAsync(ct);

            if (chunk.Count == 0)
                break;

            var task = await index.AddDocumentsAsync(chunk, primaryKey: "id", cancellationToken: ct);
            await client.WaitForTaskAsync(task.TaskUid, timeoutMs: 120_000d, cancellationToken: ct);
            total += chunk.Count;
            log.LogInformation("Meilisearch: indexados {IndexedCount} versículos até agora.", total);
        }

        log.LogInformation("Meilisearch: reindexação concluída com {Count} versículos.", total);
    }
}

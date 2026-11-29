using System.Text.Json.Serialization;
using BibliaOnline.Application.Abstractions;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Infrastructure.Persistence;
using BibliaOnline.Infrastructure.Search;
using Meilisearch;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BibliaOnline.Infrastructure.Services;

public sealed class VerseSearchService(
    MeilisearchClient client,
    AppDbContext db,
    IMemoryCache cache,
    IOptions<MeilisearchOptions> options,
    ILogger<VerseSearchService> log) : IVerseSearchService
{
    private const string BookNamesCacheKey = "search:book-names";
    private readonly MeilisearchOptions _opt = options.Value;

    public async Task<SearchResultDto> SearchAsync(string query, Guid? bibleVersionId, int page, int pageSize, CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var q = (query ?? string.Empty).Trim();
        if (q.Length < 2)
            return new SearchResultDto(Array.Empty<SearchHitDto>(), page, pageSize, HasMore: false);

        try
        {
            var reference = ReferenceQueryParser.TryParse(q, await GetBookSlugsByNameAsync(ct));

            var sq = new SearchQuery
            {
                Limit = pageSize,
                Offset = (page - 1) * pageSize,
                AttributesToHighlight = new[] { "text" },
                HighlightPreTag = "<mark>",
                HighlightPostTag = "</mark>"
            };

            var filters = new List<string>();
            if (bibleVersionId.HasValue)
                filters.Add($"bibleVersionId = \"{bibleVersionId.Value}\"");

            string searchText;
            if (reference is not null)
            {
                // Referência: busca vazia com filtro exato, na ordem do texto bíblico.
                searchText = string.Empty;
                filters.Add($"bookSlug = \"{reference.BookSlug}\"");
                filters.Add($"chapterNumber = {reference.Chapter}");
                if (reference.Verse.HasValue)
                    filters.Add($"verseNumber = {reference.Verse.Value}");
                sq.Sort = new[] { "chapterNumber:asc", "verseNumber:asc" };
            }
            else
            {
                searchText = q;
            }

            if (filters.Count > 0)
                sq.Filter = string.Join(" AND ", filters);

            var result = await client.Index(_opt.VersesIndex).SearchAsync<VerseHit>(searchText, sq, ct);
            var hits = result.Hits ?? Array.Empty<VerseHit>();
            var list = new List<SearchHitDto>(hits.Count);

            foreach (var h in hits)
            {
                if (!Guid.TryParse(h.BibleVersionId, out var vid) || !Guid.TryParse(h.BookId, out var bid))
                    continue;

                list.Add(new SearchHitDto(
                    vid,
                    h.VersionCode,
                    bid,
                    h.BookSlug,
                    h.BookTitle,
                    h.ChapterNumber,
                    h.VerseNumber,
                    h.Text,
                    Formatted: reference is null ? h.Formatted?.Text : null));
            }

            return new SearchResultDto(list, page, pageSize, hits.Count == pageSize);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            log.LogWarning(ex, "Meilisearch indisponível ao buscar por {Query}.", q);
            return new SearchResultDto(
                Array.Empty<SearchHitDto>(),
                page,
                pageSize,
                HasMore: false,
                IsAvailable: false,
                Message: "Busca temporariamente indisponível.");
        }
    }

    /// <summary>Nome normalizado ("joao", "1 corintios", "john", "1 corinthians") → slug do livro. Fica 1 hora em memória.</summary>
    private async Task<IReadOnlyDictionary<string, string>> GetBookSlugsByNameAsync(CancellationToken ct)
    {
        if (cache.TryGetValue(BookNamesCacheKey, out IReadOnlyDictionary<string, string>? cached) && cached is not null)
            return cached;

        var titles = await db.BookTitles.AsNoTracking()
            .Select(t => new { t.Title, t.Book.Slug })
            .ToListAsync(ct);

        var map = new Dictionary<string, string>();
        foreach (var t in titles)
        {
            map.TryAdd(ReferenceQueryParser.NormalizeBookName(t.Title), t.Slug);
            map.TryAdd(ReferenceQueryParser.NormalizeBookName(t.Slug), t.Slug);
        }

        cache.Set(BookNamesCacheKey, (IReadOnlyDictionary<string, string>)map, TimeSpan.FromHours(1));
        return map;
    }

    private sealed class VerseHit
    {
        [JsonPropertyName("bibleVersionId")] public string BibleVersionId { get; set; } = string.Empty;
        [JsonPropertyName("versionCode")] public string VersionCode { get; set; } = string.Empty;
        [JsonPropertyName("bookId")] public string BookId { get; set; } = string.Empty;
        [JsonPropertyName("bookSlug")] public string BookSlug { get; set; } = string.Empty;
        [JsonPropertyName("bookTitle")] public string BookTitle { get; set; } = string.Empty;
        [JsonPropertyName("chapterNumber")] public int ChapterNumber { get; set; }
        [JsonPropertyName("verseNumber")] public int VerseNumber { get; set; }
        [JsonPropertyName("text")] public string Text { get; set; } = string.Empty;
        [JsonPropertyName("_formatted")] public FormattedText? Formatted { get; set; }
    }

    private sealed class FormattedText
    {
        [JsonPropertyName("text")] public string? Text { get; set; }
    }
}

using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Serialization;
using BibliaOnline.Application.Abstractions;
using BibliaOnline.Infrastructure.Persistence;
using BibliaOnline.Infrastructure.Search;
using Meilisearch;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BibliaOnline.Infrastructure.Services;

/// <summary>
/// Mantém o índice de versículos do Meilisearch em dia com o banco.
/// A reconstrução escreve num índice temporário e troca (swap) com o índice ativo
/// no final, então a busca continua respondendo durante todo o processo.
/// </summary>
public sealed class IndexingService(
    AppDbContext db,
    MeilisearchClient client,
    IOptions<MeilisearchOptions> options,
    ILogger<IndexingService> log) : IIndexingService
{
    // Mude este valor quando os settings ou o formato do documento mudarem,
    // para forçar uma reindexação no próximo startup.
    private const string SchemaVersion = "2";
    private const string StateDocumentId = "state";
    private const double TaskTimeoutMs = 300_000;

    private readonly MeilisearchOptions _opt = options.Value;
    private string MetaIndex => $"{_opt.VersesIndex}_meta";

    public async Task<ReindexOutcome> SyncIfOutdatedAsync(CancellationToken ct = default)
    {
        await using var gate = await PostgresAdvisoryLock.TryAcquireAsync(db, PostgresAdvisoryLock.SearchIndex, ct);
        if (gate is null)
            return ReindexOutcome.AlreadyRunning;

        var fingerprint = await ComputeFingerprintAsync(ct);
        var indexed = await ReadIndexedFingerprintAsync(ct);
        if (indexed == fingerprint)
        {
            log.LogInformation("Meilisearch: índice já está atualizado ({Fingerprint}).", fingerprint);
            return ReindexOutcome.UpToDate;
        }

        await RebuildAsync(fingerprint, ct);
        return ReindexOutcome.Rebuilt;
    }

    public async Task<ReindexOutcome> ReindexAllVersesAsync(CancellationToken ct = default)
    {
        await using var gate = await PostgresAdvisoryLock.TryAcquireAsync(db, PostgresAdvisoryLock.SearchIndex, ct);
        if (gate is null)
            return ReindexOutcome.AlreadyRunning;

        await RebuildAsync(await ComputeFingerprintAsync(ct), ct);
        return ReindexOutcome.Rebuilt;
    }

    private async Task RebuildAsync(string fingerprint, CancellationToken ct)
    {
        var started = DateTime.UtcNow;
        var buildIndex = $"{_opt.VersesIndex}_build_{started:yyyyMMddHHmmss}";

        await EnsureIndexAsync(_opt.VersesIndex, ct);
        await EnsureIndexAsync(buildIndex, ct);
        await ApplySettingsAsync(buildIndex, ct);

        var index = client.Index(buildIndex);
        var versions = await db.BibleVersions.AsNoTracking()
            .Where(v => v.IsActive)
            .OrderBy(v => v.Code)
            .Select(v => new { v.Id, v.Code, LanguageCode = v.Language.Code })
            .ToListAsync(ct);

        var total = 0;
        foreach (var version in versions)
        {
            var books = await db.BookTitles.AsNoTracking()
                .Where(t => t.BibleVersionId == version.Id)
                .OrderBy(t => t.Book.CanonicalNumber)
                .Select(t => new { t.BookId, t.Book.Slug, t.Title })
                .ToListAsync(ct);

            // Um lote por livro: usa o índice único (versão, livro, capítulo, versículo)
            // e evita OFFSET, cujo custo cresce a cada página.
            foreach (var book in books)
            {
                var documents = await db.Verses.AsNoTracking()
                    .Where(v => v.BibleVersionId == version.Id && v.BookId == book.BookId)
                    .OrderBy(v => v.ChapterNumber).ThenBy(v => v.VerseNumber)
                    .Select(v => new VerseDocument
                    {
                        Id = v.Id.ToString(),
                        BibleVersionId = version.Id.ToString(),
                        VersionCode = version.Code,
                        LanguageCode = version.LanguageCode,
                        BookId = book.BookId.ToString(),
                        BookSlug = book.Slug,
                        BookTitle = book.Title,
                        ChapterNumber = v.ChapterNumber,
                        VerseNumber = v.VerseNumber,
                        Text = v.Text
                    })
                    .ToListAsync(ct);

                if (documents.Count == 0)
                    continue;

                var task = await index.AddDocumentsAsync(documents, primaryKey: "id", cancellationToken: ct);
                await WaitAsync(task.TaskUid, ct);
                total += documents.Count;
            }

            log.LogInformation("Meilisearch: {Version} indexada ({Total} versículos até agora).", version.Code, total);
        }

        var swap = await client.SwapIndexesAsync(new List<IndexSwap> { new(_opt.VersesIndex, buildIndex) }, ct);
        await WaitAsync(swap.TaskUid, ct);
        // Depois da troca, o índice temporário guarda o conteúdo antigo.
        await client.DeleteIndexAsync(buildIndex, ct);

        await WriteIndexedFingerprintAsync(fingerprint, ct);
        log.LogInformation("Meilisearch: reindexação concluída com {Count} versículos em {Seconds:F0}s.",
            total, (DateTime.UtcNow - started).TotalSeconds);
    }

    /// <summary>Resumo do conteúdo indexável: muda quando uma versão é ativada, desativada ou reimportada.</summary>
    private async Task<string> ComputeFingerprintAsync(CancellationToken ct)
    {
        var rows = await db.BibleVersions.AsNoTracking()
            .Where(v => v.IsActive)
            .OrderBy(v => v.Code)
            .Select(v => new { v.Code, v.ImportedAtUtc, Verses = v.Verses.Count() })
            .ToListAsync(ct);

        var raw = SchemaVersion + "|" + string.Join("|", rows.Select(r => $"{r.Code}:{r.Verses}:{r.ImportedAtUtc:O}"));
        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(raw)))[..16];
    }

    private async Task<string?> ReadIndexedFingerprintAsync(CancellationToken ct)
    {
        try
        {
            var state = await client.Index(MetaIndex).GetDocumentAsync<IndexState>(StateDocumentId, cancellationToken: ct);
            return state.Fingerprint;
        }
        catch (MeilisearchApiError ex) when (ex.Code is "index_not_found" or "document_not_found")
        {
            return null;
        }
    }

    private async Task WriteIndexedFingerprintAsync(string fingerprint, CancellationToken ct)
    {
        await EnsureIndexAsync(MetaIndex, ct);
        var task = await client.Index(MetaIndex).AddDocumentsAsync(
            new[] { new IndexState { Id = StateDocumentId, Fingerprint = fingerprint, IndexedAtUtc = DateTime.UtcNow } },
            primaryKey: "id",
            cancellationToken: ct);
        await WaitAsync(task.TaskUid, ct);
    }

    private async Task EnsureIndexAsync(string uid, CancellationToken ct)
    {
        try
        {
            await client.GetIndexAsync(uid, ct);
        }
        catch (MeilisearchApiError ex) when (ex.Code == "index_not_found")
        {
            var task = await client.CreateIndexAsync(uid, "id", ct);
            await WaitAsync(task.TaskUid, ct);
        }
    }

    private async Task ApplySettingsAsync(string uid, CancellationToken ct)
    {
        var settings = new Settings
        {
            SearchableAttributes = new[] { "text", "bookTitle", "bookSlug", "versionCode" },
            FilterableAttributes = new[] { "bibleVersionId", "bookSlug", "languageCode", "versionCode", "chapterNumber", "verseNumber" },
            SortableAttributes = new[] { "chapterNumber", "verseNumber" },
            RankingRules = new[] { "words", "typo", "proximity", "attribute", "sort", "exactness" }
        };
        var task = await client.Index(uid).UpdateSettingsAsync(settings, ct);
        await WaitAsync(task.TaskUid, ct);
    }

    private async Task WaitAsync(int taskUid, CancellationToken ct)
    {
        var info = await client.WaitForTaskAsync(taskUid, TaskTimeoutMs, 200, ct);
        if (info.Status == TaskInfoStatus.Failed)
            throw new InvalidOperationException($"Tarefa {taskUid} do Meilisearch falhou: {info.Error?.GetValueOrDefault("message")}");
    }

    private sealed class IndexState
    {
        [JsonPropertyName("id")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("fingerprint")]
        public string Fingerprint { get; set; } = string.Empty;

        [JsonPropertyName("indexedAtUtc")]
        public DateTime IndexedAtUtc { get; set; }
    }
}

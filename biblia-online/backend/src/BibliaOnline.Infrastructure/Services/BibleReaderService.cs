using BibliaOnline.Application.Abstractions;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BibliaOnline.Infrastructure.Services;

public sealed class BibleReaderService(AppDbContext db) : IBibleReaderService
{
    public async Task<IReadOnlyList<LanguageDto>> GetLanguagesAsync(CancellationToken ct = default)
    {
        return await db.Languages.AsNoTracking()
            .OrderBy(x => x.Code)
            .Select(x => new LanguageDto(x.Id, x.Code, x.NativeName, x.EnglishName, x.IsRtl))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<BibleVersionDto>> GetVersionsAsync(Guid? languageId, CancellationToken ct = default)
    {
        var q = db.BibleVersions.AsNoTracking().Where(x => x.IsActive);
        if (languageId.HasValue)
            q = q.Where(x => x.LanguageId == languageId.Value);
        return await q.OrderBy(x => x.Language.Code).ThenBy(x => x.Name)
            .Select(x => new BibleVersionDto(
                x.Id,
                x.LanguageId,
                x.Code,
                x.Name,
                x.Description,
                x.IsActive,
                x.LicenseName,
                x.LicenseUrl,
                x.SourceName,
                x.SourceUrl,
                x.CopyrightNotice,
                x.AttributionRequired,
                x.ShareAlikeRequired,
                x.AllowCommercialUse,
                x.AllowDerivatives))
            .ToListAsync(ct);
    }

    public async Task<BibleVersionDto?> GetVersionByCodeAsync(string code, CancellationToken ct = default)
    {
        var normalized = code.Trim().ToLowerInvariant();
        return await db.BibleVersions.AsNoTracking()
            .Where(x => x.IsActive && x.Code.ToLower() == normalized)
            .Select(x => new BibleVersionDto(
                x.Id,
                x.LanguageId,
                x.Code,
                x.Name,
                x.Description,
                x.IsActive,
                x.LicenseName,
                x.LicenseUrl,
                x.SourceName,
                x.SourceUrl,
                x.CopyrightNotice,
                x.AttributionRequired,
                x.ShareAlikeRequired,
                x.AllowCommercialUse,
                x.AllowDerivatives))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<IReadOnlyList<BookListItemDto>> GetBooksAsync(Guid bibleVersionId, CancellationToken ct = default)
    {
        // Só livros que têm texto nesta versão (um Novo Testamento sozinho não lista Gênesis).
        // O MAX usa o índice único (versão, livro, capítulo, versículo).
        return await db.BookTitles.AsNoTracking()
            .Where(t => t.BibleVersionId == bibleVersionId)
            .Select(t => new
            {
                t.Book.Id,
                t.Book.CanonicalNumber,
                t.Book.Slug,
                t.Title,
                ChapterCount = db.Verses
                    .Where(v => v.BibleVersionId == bibleVersionId && v.BookId == t.BookId)
                    .Max(v => (int?)v.ChapterNumber) ?? 0
            })
            .Where(b => b.ChapterCount > 0)
            .OrderBy(b => b.CanonicalNumber)
            .Select(b => new BookListItemDto(b.Id, b.CanonicalNumber, b.Slug, b.Title, b.ChapterCount))
            .ToListAsync(ct);
    }

    public async Task<ChapterDto?> GetChapterAsync(Guid bibleVersionId, string bookSlug, int chapterNumber, CancellationToken ct = default)
    {
        var version = await db.BibleVersions.AsNoTracking()
            .Where(v => v.Id == bibleVersionId)
            .Select(v => new { v.Code, v.Name, LanguageCode = v.Language.Code })
            .FirstOrDefaultAsync(ct);
        if (version is null)
            return null;

        var books = await GetBooksAsync(bibleVersionId, ct);
        var index = books.ToList().FindIndex(b => b.Slug == bookSlug);
        if (index < 0)
            return null;
        var book = books[index];
        if (chapterNumber < 1 || chapterNumber > book.ChapterCount)
            return null;

        var verses = await db.Verses.AsNoTracking()
            .Where(v => v.BibleVersionId == bibleVersionId && v.BookId == book.Id && v.ChapterNumber == chapterNumber)
            .OrderBy(v => v.VerseNumber)
            .Select(v => new VerseDto(v.VerseNumber, v.Text))
            .ToListAsync(ct);

        if (verses.Count == 0)
            return null;

        return new ChapterDto(
            bibleVersionId,
            version.Code,
            version.Name,
            version.LanguageCode,
            book.Id,
            book.Slug,
            book.Title,
            chapterNumber,
            book.ChapterCount,
            PreviousChapter(books, index, chapterNumber),
            NextChapter(books, index, chapterNumber),
            verses);
    }

    /// <summary>Capítulo anterior; no capítulo 1, o último capítulo do livro anterior.</summary>
    internal static ChapterRefDto? PreviousChapter(IReadOnlyList<BookListItemDto> books, int bookIndex, int chapter)
    {
        var book = books[bookIndex];
        if (chapter > 1)
            return new ChapterRefDto(book.Slug, book.Title, chapter - 1);
        if (bookIndex == 0)
            return null;
        var previous = books[bookIndex - 1];
        return new ChapterRefDto(previous.Slug, previous.Title, previous.ChapterCount);
    }

    /// <summary>Próximo capítulo; no último, o capítulo 1 do próximo livro. Null no fim de Apocalipse.</summary>
    internal static ChapterRefDto? NextChapter(IReadOnlyList<BookListItemDto> books, int bookIndex, int chapter)
    {
        var book = books[bookIndex];
        if (chapter < book.ChapterCount)
            return new ChapterRefDto(book.Slug, book.Title, chapter + 1);
        if (bookIndex == books.Count - 1)
            return null;
        var next = books[bookIndex + 1];
        return new ChapterRefDto(next.Slug, next.Title, 1);
    }
}

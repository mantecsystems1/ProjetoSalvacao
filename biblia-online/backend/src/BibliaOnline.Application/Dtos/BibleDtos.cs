namespace BibliaOnline.Application.Dtos;

public record LanguageDto(Guid Id, string Code, string NativeName, string EnglishName, bool IsRtl);

public record BibleVersionDto(
    Guid Id,
    Guid LanguageId,
    string Code,
    string Name,
    string? Description,
    bool IsActive,
    string? LicenseName,
    string? LicenseUrl,
    string? SourceName,
    string? SourceUrl,
    string? CopyrightNotice,
    bool AttributionRequired,
    bool ShareAlikeRequired,
    bool AllowCommercialUse,
    bool AllowDerivatives);

public record BookListItemDto(Guid Id, int CanonicalNumber, string Slug, string Title, int ChapterCount);

/// <summary>Aponta para um capítulo (usado na navegação anterior/próximo, inclusive entre livros).</summary>
public record ChapterRefDto(string BookSlug, string BookTitle, int ChapterNumber);

public record VerseDto(int VerseNumber, string Text);

public record ChapterDto(
    Guid BibleVersionId,
    string VersionCode,
    string VersionName,
    string LanguageCode,
    Guid BookId,
    string BookSlug,
    string BookTitle,
    int ChapterNumber,
    int ChapterCount,
    ChapterRefDto? Previous,
    ChapterRefDto? Next,
    IReadOnlyList<VerseDto> Verses);

public record SearchHitDto(
    Guid BibleVersionId,
    string VersionCode,
    Guid BookId,
    string BookSlug,
    string BookTitle,
    int ChapterNumber,
    int VerseNumber,
    string Text,
    string? Formatted);

public record SearchResultDto(
    IReadOnlyList<SearchHitDto> Items,
    int Page,
    int PageSize,
    bool HasMore,
    bool IsAvailable = true,
    string? Message = null);

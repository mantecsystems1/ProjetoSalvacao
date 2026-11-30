using BibliaOnline.Domain.Common;

namespace BibliaOnline.Domain.Entities;

public class BibleVersion : Entity
{
    public Guid LanguageId { get; set; }
    public Language Language { get; set; } = null!;

    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public string? LicenseName { get; set; }
    public string? LicenseUrl { get; set; }
    public string? SourceName { get; set; }
    public string? SourceUrl { get; set; }
    public string? CopyrightNotice { get; set; }
    public bool AttributionRequired { get; set; }
    public bool ShareAlikeRequired { get; set; }
    public bool AllowCommercialUse { get; set; }
    public bool AllowDerivatives { get; set; }
    public DateTime? ImportedAtUtc { get; set; }

    /// <summary>SHA-256 dos arquivos e metadados importados; o importador pula a versão quando não mudou.</summary>
    public string? ContentHash { get; set; }

    public ICollection<BookTitle> BookTitles { get; set; } = new List<BookTitle>();
    public ICollection<Verse> Verses { get; set; } = new List<Verse>();
}

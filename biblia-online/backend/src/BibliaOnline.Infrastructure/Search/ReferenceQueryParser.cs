using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace BibliaOnline.Infrastructure.Search;

public sealed record BibleReference(string BookSlug, int Chapter, int? Verse);

/// <summary>
/// Reconhece referências como "João 3:16", "1 Coríntios 13", "Salmos 23.1" ou "john 3 16".
/// Só é referência quando o nome bate com um livro conhecido; "amor 3" continua sendo busca por texto.
/// </summary>
public static partial class ReferenceQueryParser
{
    [GeneratedRegex(@"^(?<book>.+?)\s*(?<chapter>\d{1,3})(?:\s*[:.,\s]\s*(?<verse>\d{1,3}))?$", RegexOptions.CultureInvariant)]
    private static partial Regex ReferencePattern();

    public static BibleReference? TryParse(string query, IReadOnlyDictionary<string, string> bookSlugsByName)
    {
        var match = ReferencePattern().Match(query.Trim());
        if (!match.Success)
            return null;

        var name = NormalizeBookName(match.Groups["book"].Value);
        if (name.Length == 0 || !bookSlugsByName.TryGetValue(name, out var slug))
            return null;

        var chapter = int.Parse(match.Groups["chapter"].Value, CultureInfo.InvariantCulture);
        int? verse = match.Groups["verse"].Success
            ? int.Parse(match.Groups["verse"].Value, CultureInfo.InvariantCulture)
            : null;

        return chapter < 1 || verse < 1 ? null : new BibleReference(slug, chapter, verse);
    }

    /// <summary>Minúsculas, sem acentos, hífens viram espaço e espaços repetidos somem: "1-Coríntios " → "1 corintios".</summary>
    public static string NormalizeBookName(string name)
    {
        var decomposed = name.Trim().ToLowerInvariant().Replace('-', ' ').Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder(decomposed.Length);
        var lastWasSpace = false;
        foreach (var c in decomposed)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) == UnicodeCategory.NonSpacingMark)
                continue;
            if (char.IsWhiteSpace(c))
            {
                if (!lastWasSpace && sb.Length > 0)
                    sb.Append(' ');
                lastWasSpace = true;
                continue;
            }
            sb.Append(c);
            lastWasSpace = false;
        }
        return sb.ToString().TrimEnd().Normalize(NormalizationForm.FormC);
    }
}

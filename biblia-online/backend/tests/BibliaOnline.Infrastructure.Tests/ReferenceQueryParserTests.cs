using BibliaOnline.Infrastructure.Search;

namespace BibliaOnline.Infrastructure.Tests;

public sealed class ReferenceQueryParserTests
{
    private static readonly IReadOnlyDictionary<string, string> Books = new Dictionary<string, string>
    {
        ["joao"] = "john",
        ["john"] = "john",
        ["1 corintios"] = "1-corinthians",
        ["salmos"] = "psalms",
    };

    [Theory]
    [InlineData("João 3:16", "john", 3, 16)]
    [InlineData("joao 3 16", "john", 3, 16)]
    [InlineData("John 3.16", "john", 3, 16)]
    [InlineData("1 Coríntios 13", "1-corinthians", 13, null)]
    [InlineData("1-corintios 13:4", "1-corinthians", 13, 4)]
    [InlineData("  Salmos   23 ", "psalms", 23, null)]
    [InlineData("Salmos23", "psalms", 23, null)]
    public void TryParse_RecognisesReferencesToKnownBooks(string query, string slug, int chapter, int? verse)
    {
        var reference = ReferenceQueryParser.TryParse(query, Books);

        Assert.Equal(new BibleReference(slug, chapter, verse), reference);
    }

    [Theory]
    [InlineData("amor 3")]
    [InlineData("os 7 anjos")]
    [InlineData("graça")]
    [InlineData("João 0")]
    [InlineData("3:16")]
    public void TryParse_ReturnsNull_ForPlainTextOrInvalidReferences(string query)
    {
        Assert.Null(ReferenceQueryParser.TryParse(query, Books));
    }

    [Theory]
    [InlineData("Êxodo", "exodo")]
    [InlineData("1-Coríntios ", "1 corintios")]
    [InlineData("Cântico  dos   Cânticos", "cantico dos canticos")]
    public void NormalizeBookName_RemovesAccentsCaseAndExtraSpaces(string input, string expected)
    {
        Assert.Equal(expected, ReferenceQueryParser.NormalizeBookName(input));
    }
}

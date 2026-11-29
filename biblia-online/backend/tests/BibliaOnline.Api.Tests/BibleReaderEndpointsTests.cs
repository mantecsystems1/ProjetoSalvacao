using System.Net;
using System.Net.Http.Json;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Infrastructure.Persistence.Seed;

namespace BibliaOnline.Api.Tests;

public sealed class BibleReaderEndpointsTests(BibliaApiFactory factory) : IClassFixture<BibliaApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Health_ReturnsOk()
    {
        var res = await _client.GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
    }

    [Fact]
    public async Task Versions_ListsActiveVersions()
    {
        var versions = await _client.GetFromJsonAsync<List<BibleVersionDto>>("/api/v1/versions");

        Assert.NotNull(versions);
        Assert.Contains(versions!, v => v.Code == "pt-pd-sample");
        Assert.Contains(versions!, v => v.Code == "web-sample");
    }

    [Fact]
    public async Task VersionByCode_IsCaseInsensitive()
    {
        var version = await _client.GetFromJsonAsync<BibleVersionDto>("/api/v1/versions/by-code/WEB-SAMPLE");
        Assert.Equal(SampleBibleSeed.VersionEnSample, version!.Id);
    }

    [Fact]
    public async Task VersionByCode_Returns404_WhenUnknown()
    {
        var res = await _client.GetAsync("/api/v1/versions/by-code/nao-existe");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Books_ReturnsTitlesForTheVersion()
    {
        var books = await _client.GetFromJsonAsync<List<BookListItemDto>>($"/api/v1/versions/{SampleBibleSeed.VersionPtSample}/books");

        Assert.Equal(new[] { "genesis", "exodus" }, books!.Select(b => b.Slug));
        Assert.Equal("Gênesis", books[0].Title);
        Assert.Equal(new[] { 1, 2 }, books.Select(b => b.ChapterCount));
    }

    [Fact]
    public async Task Books_OmitsBooksWithoutTextInTheVersion()
    {
        // Êxodo só tem texto na versão PT do seed de teste.
        var books = await _client.GetFromJsonAsync<List<BookListItemDto>>($"/api/v1/versions/{SampleBibleSeed.VersionEnSample}/books");

        Assert.Equal(new[] { "genesis" }, books!.Select(b => b.Slug));
    }

    [Theory]
    [InlineData("genesis", 1, null, null, "exodus", 1)]
    [InlineData("exodus", 1, "genesis", 1, "exodus", 2)]
    [InlineData("exodus", 2, "exodus", 1, null, null)]
    public async Task Chapter_LinksToPreviousAndNext_AcrossBooks(
        string book, int chapter, string? prevBook, int? prevChapter, string? nextBook, int? nextChapter)
    {
        var dto = await _client.GetFromJsonAsync<ChapterDto>($"/api/v1/versions/{SampleBibleSeed.VersionPtSample}/books/{book}/chapters/{chapter}");

        Assert.Equal(prevBook, dto!.Previous?.BookSlug);
        Assert.Equal(prevChapter, dto.Previous?.ChapterNumber);
        Assert.Equal(nextBook, dto.Next?.BookSlug);
        Assert.Equal(nextChapter, dto.Next?.ChapterNumber);
    }

    [Fact]
    public async Task Chapter_IncludesVersionAndChapterCount()
    {
        var dto = await _client.GetFromJsonAsync<ChapterDto>($"/api/v1/versions/{SampleBibleSeed.VersionPtSample}/books/exodus/chapters/1");

        Assert.Equal("pt", dto!.LanguageCode);
        Assert.Equal("Amostra PT (domínio público)", dto.VersionName);
        Assert.Equal(2, dto.ChapterCount);
    }

    [Fact]
    public async Task Chapter_ReturnsVersesInOrder()
    {
        var chapter = await _client.GetFromJsonAsync<ChapterDto>($"/api/v1/versions/{SampleBibleSeed.VersionPtSample}/books/genesis/chapters/1");

        Assert.Equal("Gênesis", chapter!.BookTitle);
        Assert.Equal(new[] { 1, 2, 3 }, chapter.Verses.Select(v => v.VerseNumber));
    }

    [Theory]
    [InlineData("genesis", 99)]
    [InlineData("livro-inexistente", 1)]
    public async Task Chapter_Returns404_WhenMissing(string book, int chapter)
    {
        var res = await _client.GetAsync($"/api/v1/versions/{SampleBibleSeed.VersionPtSample}/books/{book}/chapters/{chapter}");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Search_ReturnsEmpty_ForQueriesShorterThanTwoCharacters()
    {
        var result = await _client.GetFromJsonAsync<SearchResultDto>("/api/v1/search?q=a");

        Assert.Empty(result!.Items);
        Assert.True(result.IsAvailable);
    }

    [Fact]
    public async Task Search_ReportsUnavailable_WhenMeilisearchIsDown()
    {
        var result = await _client.GetFromJsonAsync<SearchResultDto>("/api/v1/search?q=luz");

        Assert.False(result!.IsAvailable);
        Assert.Empty(result.Items);
    }
}

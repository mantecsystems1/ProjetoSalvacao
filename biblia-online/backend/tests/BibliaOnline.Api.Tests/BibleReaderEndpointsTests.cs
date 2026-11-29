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

        var genesis = Assert.Single(books!);
        Assert.Equal("genesis", genesis.Slug);
        Assert.Equal("Gênesis", genesis.Title);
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

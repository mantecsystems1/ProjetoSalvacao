using System.Net;
using System.Net.Http.Json;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Infrastructure.Persistence.Seed;

namespace BibliaOnline.Api.Tests;

public sealed class UserLibraryEndpointsTests(BibliaApiFactory factory) : IClassFixture<BibliaApiFactory>
{
    private static AddFavoriteRequest Genesis1(int verse) =>
        new(SampleBibleSeed.VersionPtSample, SampleBibleSeed.BookGenesis, 1, verse);

    [Fact]
    public async Task Favorites_RequireAuthentication()
    {
        var res = await factory.CreateClient().GetAsync("/api/v1/me/favorites");
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Favorites_AddListAndRemove()
    {
        var client = factory.CreateClient();
        client.Authenticated((await client.RegisterAsync()).AccessToken);

        var added = await client.PostAsJsonAsync("/api/v1/me/favorites", Genesis1(3));
        Assert.Equal(HttpStatusCode.OK, added.StatusCode);
        var favorite = (await added.Content.ReadFromJsonAsync<FavoriteDto>())!;
        Assert.Equal("Gênesis", favorite.BookTitle);

        var list = await client.GetFromJsonAsync<List<FavoriteDto>>("/api/v1/me/favorites");
        Assert.Single(list!);

        var duplicate = await client.PostAsJsonAsync("/api/v1/me/favorites", Genesis1(3));
        Assert.Equal(HttpStatusCode.BadRequest, duplicate.StatusCode);

        Assert.Equal(HttpStatusCode.NoContent, (await client.DeleteAsync($"/api/v1/me/favorites/{favorite.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.DeleteAsync($"/api/v1/me/favorites/{favorite.Id}")).StatusCode);
    }

    [Fact]
    public async Task Favorites_RejectVersesThatDoNotExist()
    {
        var client = factory.CreateClient();
        client.Authenticated((await client.RegisterAsync()).AccessToken);

        var res = await client.PostAsJsonAsync("/api/v1/me/favorites", Genesis1(999));

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Favorites_AreIsolatedPerUser()
    {
        var alice = factory.CreateClient();
        alice.Authenticated((await alice.RegisterAsync()).AccessToken);
        var added = await alice.PostAsJsonAsync("/api/v1/me/favorites", Genesis1(1));
        var favorite = (await added.Content.ReadFromJsonAsync<FavoriteDto>())!;

        var bob = factory.CreateClient();
        bob.Authenticated((await bob.RegisterAsync()).AccessToken);

        Assert.Empty((await bob.GetFromJsonAsync<List<FavoriteDto>>("/api/v1/me/favorites"))!);
        Assert.Equal(HttpStatusCode.NotFound, (await bob.DeleteAsync($"/api/v1/me/favorites/{favorite.Id}")).StatusCode);
    }

    [Fact]
    public async Task ReadingHistory_TouchIsIdempotentPerChapter()
    {
        var client = factory.CreateClient();
        client.Authenticated((await client.RegisterAsync()).AccessToken);
        var body = new TouchHistoryRequest(SampleBibleSeed.VersionPtSample, SampleBibleSeed.BookGenesis, 1);

        Assert.Equal(HttpStatusCode.NoContent, (await client.PostAsJsonAsync("/api/v1/me/reading-history", body)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await client.PostAsJsonAsync("/api/v1/me/reading-history", body)).StatusCode);

        var history = await client.GetFromJsonAsync<List<ReadingHistoryDto>>("/api/v1/me/reading-history");
        var entry = Assert.Single(history!);
        Assert.Equal(1, entry.ChapterNumber);
    }

    [Fact]
    public async Task AdminReindex_IsForbiddenForRegularUsers()
    {
        var client = factory.CreateClient();
        client.Authenticated((await client.RegisterAsync()).AccessToken);

        var res = await client.PostAsync("/api/v1/admin/search/reindex", null);

        Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
    }
}

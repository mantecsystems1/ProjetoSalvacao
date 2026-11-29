using System.Net;
using System.Net.Http.Json;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Infrastructure.Persistence;
using BibliaOnline.Infrastructure.Persistence.Seed;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace BibliaOnline.Api.Tests;

public sealed class ChallengeEndpointsTests(GamesApiFactory factory) : IClassFixture<GamesApiFactory>
{
    private async Task<(HttpClient Client, string Name)> LoggedInAsync(string name)
    {
        var client = factory.CreateClient();
        var res = await client.PostAsJsonAsync("/api/v1/auth/register",
            new RegisterRequest($"{name.ToLowerInvariant()}-{Guid.NewGuid():N}@example.com", "senha-segura-123", name));
        client.Authenticated((await res.Content.ReadFromJsonAsync<AuthResponse>())!.AccessToken);
        return (client, name);
    }

    private static async Task<ChallengeSummaryDto> CreateAsync(HttpClient client, string? title = null)
    {
        var res = await client.PostAsJsonAsync("/api/v1/challenges", new CreateChallengeRequest(SampleBibleSeed.VersionPtSample, title, 5));
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<ChallengeSummaryDto>())!;
    }

    [Fact]
    public async Task Create_RequiresLogin()
    {
        var res = await factory.CreateClient().PostAsJsonAsync("/api/v1/challenges", new CreateChallengeRequest(SampleBibleSeed.VersionPtSample, null));
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Create_ReturnsShortCodeAndDefaultTitle()
    {
        var (ana, _) = await LoggedInAsync("Ana");

        var created = await CreateAsync(ana);

        Assert.Matches("^[2-9A-HJKMNP-Z]{8}$", created.Code);
        Assert.Equal("Desafio de Ana", created.Title);
        Assert.Equal(5, created.QuestionCount);
        Assert.False(created.IsExpired);
    }

    [Fact]
    public async Task Play_HidesAnswers_AndAnyoneCanOpenTheLink()
    {
        var (ana, _) = await LoggedInAsync("Ana");
        var created = await CreateAsync(ana, "Célula de quinta");

        var res = await factory.CreateClient().GetAsync($"/api/v1/challenges/{created.Code.ToLowerInvariant()}");
        var json = await res.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.DoesNotContain("correctIndex", json, StringComparison.OrdinalIgnoreCase);
        var play = System.Text.Json.JsonSerializer.Deserialize<ChallengePlayDto>(json, new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web))!;
        Assert.Equal("Célula de quinta", play.Summary.Title);
        Assert.Equal(5, play.Questions.Count);
        Assert.Null(play.MyResult);
    }

    [Fact]
    public async Task Submit_ScoresOnTheServer_RanksPlayers_AndAllowsOnlyOneTry()
    {
        var (ana, _) = await LoggedInAsync("Ana");
        var created = await CreateAsync(ana);
        var correct = await CorrectAnswersAsync(created.Code);

        // Ana acerta tudo; Bruno erra a primeira.
        var anaResult = await SubmitAsync(ana, created.Code, correct);
        var (bruno, _) = await LoggedInAsync("Bruno");
        var brunoAnswers = correct.Select((a, i) => i == 0 ? (a + 1) % 4 : a).ToList();
        var brunoResult = await SubmitAsync(bruno, created.Code, brunoAnswers);

        Assert.Equal(5, anaResult.Score);
        Assert.Equal(1, anaResult.Position);
        Assert.Equal(4, brunoResult.Score);
        Assert.Equal(2, brunoResult.Position);
        Assert.Equal(correct, brunoResult.CorrectIndexes);

        var again = await bruno.PostAsJsonAsync($"/api/v1/challenges/{created.Code}/entries", new SubmitChallengeRequest(correct));
        Assert.Equal(HttpStatusCode.Conflict, again.StatusCode);

        var ranking = await bruno.GetFromJsonAsync<List<ChallengeRankingItemDto>>($"/api/v1/challenges/{created.Code}/ranking");
        Assert.Equal(new[] { "Ana", "Bruno" }, ranking!.Select(r => r.DisplayName));
        Assert.True(ranking[1].IsMe);

        var replay = await bruno.GetFromJsonAsync<ChallengePlayDto>($"/api/v1/challenges/{created.Code}");
        Assert.Equal(4, replay!.MyResult!.Score);
    }

    [Fact]
    public async Task Submit_RejectsWrongNumberOfAnswers()
    {
        var (ana, _) = await LoggedInAsync("Ana");
        var created = await CreateAsync(ana);

        var res = await ana.PostAsJsonAsync($"/api/v1/challenges/{created.Code}/entries", new SubmitChallengeRequest(new[] { 0, 1 }));

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Submit_Returns410_WhenExpired()
    {
        var (ana, _) = await LoggedInAsync("Ana");
        var created = await CreateAsync(ana);
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var challenge = await db.Challenges.SingleAsync(c => c.Code == created.Code);
            challenge.ExpiresAtUtc = DateTime.UtcNow.AddMinutes(-1);
            await db.SaveChangesAsync();
        }

        var res = await ana.PostAsJsonAsync($"/api/v1/challenges/{created.Code}/entries", new SubmitChallengeRequest(new[] { 0, 0, 0, 0, 0 }));

        Assert.Equal(HttpStatusCode.Gone, res.StatusCode);
    }

    [Fact]
    public async Task Mine_ListsCreatedAndPlayedChallenges()
    {
        var (ana, _) = await LoggedInAsync("Ana");
        var created = await CreateAsync(ana);
        var (bruno, _) = await LoggedInAsync("Bruno");
        await SubmitAsync(bruno, created.Code, new[] { 0, 0, 0, 0, 0 });

        var brunoList = await bruno.GetFromJsonAsync<List<ChallengeSummaryDto>>("/api/v1/me/challenges");
        var anaList = await ana.GetFromJsonAsync<List<ChallengeSummaryDto>>("/api/v1/me/challenges");

        Assert.Contains(brunoList!, c => c.Code == created.Code && c.Participants == 1);
        Assert.Contains(anaList!, c => c.Code == created.Code);
    }

    [Fact]
    public async Task Unknown_Code_Returns404()
    {
        var res = await factory.CreateClient().GetAsync("/api/v1/challenges/NAOEXIST");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    private async Task<List<int>> CorrectAnswersAsync(string code)
    {
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var json = await db.Challenges.Where(c => c.Code == code).Select(c => c.QuestionsJson).SingleAsync();
        return System.Text.Json.JsonSerializer.Deserialize<List<QuizQuestionDto>>(json)!.Select(q => q.CorrectIndex).ToList();
    }

    private static async Task<ChallengeResultDto> SubmitAsync(HttpClient client, string code, IReadOnlyList<int> answers)
    {
        var res = await client.PostAsJsonAsync($"/api/v1/challenges/{code}/entries", new SubmitChallengeRequest(answers));
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<ChallengeResultDto>())!;
    }
}

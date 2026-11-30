using System.Net;
using System.Net.Http.Json;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Domain.Entities;
using BibliaOnline.Infrastructure.Games;
using BibliaOnline.Infrastructure.Persistence;
using BibliaOnline.Infrastructure.Persistence.Seed;

namespace BibliaOnline.Api.Tests;

/// <summary>Os jogos precisam de pelo menos 4 livros com versículos de tamanho médio.</summary>
public sealed class GamesApiFactory : BibliaApiFactory
{
    protected override void SeedExtra(AppDbContext db)
    {
        var books = new (string Slug, string Title, int Number)[] { ("leviticus", "Levítico", 3), ("numbers", "Números", 4), ("deuteronomy", "Deuteronômio", 5) };
        foreach (var (slug, title, number) in books)
        {
            var book = new Book { CanonicalNumber = number, Slug = slug };
            db.Books.Add(book);
            db.BookTitles.Add(new BookTitle { BibleVersionId = SampleBibleSeed.VersionPtSample, BookId = book.Id, Title = title });
            for (var v = 1; v <= 4; v++)
            {
                db.Verses.Add(new Verse
                {
                    BibleVersionId = SampleBibleSeed.VersionPtSample,
                    BookId = book.Id,
                    ChapterNumber = 1,
                    VerseNumber = v,
                    Text = $"E falou o Senhor a Moisés no deserto, dizendo palavras sobre {title} número {v}."
                });
            }
        }
        db.SaveChanges();
    }
}

public sealed class GamesEndpointsTests(GamesApiFactory factory) : IClassFixture<GamesApiFactory>
{
    private static readonly Guid Pt = SampleBibleSeed.VersionPtSample;

    [Fact]
    public async Task Quiz_ReturnsQuestionsWithFourOptionsAndTheAnswerAmongThem()
    {
        var quiz = await factory.CreateClient().GetFromJsonAsync<QuizDto>($"/api/v1/games/quiz?versionId={Pt}&count=5");

        Assert.Equal(5, quiz!.Questions.Count);
        Assert.All(quiz.Questions, q =>
        {
            Assert.Equal(4, q.Options.Count);
            Assert.InRange(q.CorrectIndex, 0, 3);
            Assert.Equal(4, q.Options.Distinct().Count());
            if (q.Kind == "book")
                Assert.Equal(q.Reference.BookTitle, q.Options[q.CorrectIndex]);
            else
                Assert.Contains(GameRules.Blank, q.Text);
        });
    }

    [Fact]
    public async Task Quiz_Returns404_ForUnknownVersion()
    {
        var res = await factory.CreateClient().GetAsync($"/api/v1/games/quiz?versionId={Guid.NewGuid()}");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task VersePuzzle_ReturnsTheVerseSplitIntoWords()
    {
        var puzzle = await factory.CreateClient().GetFromJsonAsync<VersePuzzleDto>($"/api/v1/games/verse-puzzle?versionId={Pt}&level=2");

        Assert.Equal(puzzle!.Text, string.Join(' ', puzzle.Words));
        Assert.InRange(puzzle.Text.Length, 70, 130);
    }

    [Fact]
    public async Task Attempts_RequireLogin_AndAreValidated()
    {
        var anonymous = await factory.CreateClient().PostAsJsonAsync("/api/v1/me/games/attempts", new RecordAttemptRequest("quiz", 1, 1));
        Assert.Equal(HttpStatusCode.Unauthorized, anonymous.StatusCode);

        var client = factory.CreateClient();
        client.Authenticated((await client.RegisterAsync()).AccessToken);

        var unknownGame = await client.PostAsJsonAsync("/api/v1/me/games/attempts", new RecordAttemptRequest("xadrez", 1, 1));
        var scoreAboveTotal = await client.PostAsJsonAsync("/api/v1/me/games/attempts", new RecordAttemptRequest("quiz", 11, 10));

        Assert.Equal(HttpStatusCode.BadRequest, unknownGame.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, scoreAboveTotal.StatusCode);
    }

    [Fact]
    public async Task MysteryCharacter_CountsTowardDetectiveAchievement()
    {
        var client = factory.CreateClient();
        client.Authenticated((await client.RegisterAsync()).AccessToken);

        // Acertou na 2ª dica (3 de 4 pontos) e desistiu de outro (0 pontos).
        Assert.Equal(HttpStatusCode.NoContent,
            (await client.PostAsJsonAsync("/api/v1/me/games/attempts", new RecordAttemptRequest("personagem", 3, 4))).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent,
            (await client.PostAsJsonAsync("/api/v1/me/games/attempts", new RecordAttemptRequest("personagem", 0, 4))).StatusCode);

        var result = (await client.GetFromJsonAsync<AchievementsDto>("/api/v1/me/achievements"))!;
        var detective = result.Items.Single(i => i.Code == "detetive");
        Assert.Equal(1, detective.Progress);
        Assert.Equal(10, detective.Goal);
    }

    [Fact]
    public async Task Achievements_ReflectReadingAndGames()
    {
        var client = factory.CreateClient();
        client.Authenticated((await client.RegisterAsync()).AccessToken);

        // Lê Êxodo inteiro (2 capítulos) e termina um quiz com 8 de 10.
        foreach (var chapter in new[] { 1, 2 })
            await client.PostAsJsonAsync("/api/v1/me/reading-history", new TouchHistoryRequest(Pt, BibliaApiFactory.BookExodus, chapter));
        Assert.Equal(HttpStatusCode.NoContent,
            (await client.PostAsJsonAsync("/api/v1/me/games/attempts", new RecordAttemptRequest("quiz", 8, 10))).StatusCode);

        var result = (await client.GetFromJsonAsync<AchievementsDto>("/api/v1/me/achievements"))!;
        var byCode = result.Items.ToDictionary(i => i.Code);

        Assert.Equal(1, result.StreakDays);
        Assert.True(byCode["primeiro-capitulo"].Achieved);
        Assert.True(byCode["livro-completo"].Achieved);
        Assert.True(byCode["primeiro-quiz"].Achieved);
        Assert.False(byCode["cinquenta-acertos"].Achieved);
        Assert.Equal(8, byCode["cinquenta-acertos"].Progress);
        Assert.False(byCode["sequencia-7"].Achieved);
    }
}

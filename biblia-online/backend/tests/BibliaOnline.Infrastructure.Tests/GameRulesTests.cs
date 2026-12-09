using BibliaOnline.Infrastructure.Games;

namespace BibliaOnline.Infrastructure.Tests;

public sealed class GameRulesTests
{
    private static readonly VerseSample John316 = new("john", "João", 3, 16,
        "Porque Deus amou o mundo de tal maneira, que deu o seu Filho unigênito.");

    [Fact]
    public void BookQuestion_OffersTheRightBookAndThreeOthers()
    {
        var q = GameRules.BookQuestion(1, "BLIVRE", John316, new[] { "João", "Mateus", "Marcos", "Lucas", "Atos" }, new Random(1));

        Assert.Equal(4, q.Options.Count);
        Assert.Equal("João", q.Options[q.CorrectIndex]);
        Assert.Single(q.Options, o => o == "João");
    }

    [Fact]
    public void CompleteQuestion_BlanksOneMeaningfulWord()
    {
        var q = GameRules.CompleteQuestion(2, "BLIVRE", John316, new[] { "pastor", "caminho", "verdade", "luz" }, new Random(3));

        Assert.NotNull(q);
        var answer = q!.Options[q.CorrectIndex];
        Assert.True(answer.Length >= 5);
        Assert.NotEqual("Porque", answer); // palavra comum demais
        Assert.Contains(GameRules.Blank, q.Text);
        Assert.DoesNotContain(answer, q.Text.Replace(GameRules.Blank, ""), StringComparison.Ordinal);
    }

    [Fact]
    public void CompleteQuestion_ReturnsNull_WithoutEnoughDistractors()
    {
        Assert.Null(GameRules.CompleteQuestion(1, "X", John316, new[] { "pastor" }, new Random(1)));
    }

    [Fact]
    public void StreakDays_CountsConsecutiveDaysEndingTodayOrYesterday()
    {
        var today = new DateOnly(2026, 11, 29);
        DateOnly D(int daysAgo) => today.AddDays(-daysAgo);

        Assert.Equal(3, GameRules.StreakDays(new[] { D(0), D(1), D(2), D(4) }, today));
        Assert.Equal(2, GameRules.StreakDays(new[] { D(1), D(2) }, today)); // ainda não leu hoje
        Assert.Equal(0, GameRules.StreakDays(new[] { D(2), D(3) }, today));
        Assert.Equal(0, GameRules.StreakDays(Array.Empty<DateOnly>(), today));
    }
}

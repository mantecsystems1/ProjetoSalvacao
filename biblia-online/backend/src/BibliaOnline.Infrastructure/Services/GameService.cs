using BibliaOnline.Application.Abstractions;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Domain.Entities;
using BibliaOnline.Infrastructure.Games;
using BibliaOnline.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BibliaOnline.Infrastructure.Services;

public sealed class GameService(AppDbContext db, TimeProvider clock) : IGameService
{
    private static readonly TimeZoneInfo BrazilTime = ResolveBrazilTime();

    public async Task<QuizDto?> CreateQuizAsync(Guid bibleVersionId, int count, CancellationToken ct = default)
    {
        count = Math.Clamp(count, 3, 20);
        var versionCode = await ActiveVersionCodeAsync(bibleVersionId, ct);
        if (versionCode is null)
            return null;

        var bookTitles = await db.BookTitles.AsNoTracking()
            .Where(t => t.BibleVersionId == bibleVersionId)
            .Select(t => t.Title)
            .ToListAsync(ct);
        if (bookTitles.Count < 4)
            return null;

        // Sorteia mais versículos do que o necessário: alguns viram fonte de palavras erradas.
        var verses = await RandomVersesAsync(bibleVersionId, count * 3, 40, 220, ct);
        if (verses.Count < count)
            return null;

        var random = Random.Shared;
        var questions = new List<QuizQuestionDto>(count);
        var wordPool = verses.Skip(count).SelectMany(v => GameRules.Words(v.Text)).ToList();

        foreach (var verse in verses.Take(count))
        {
            var number = questions.Count + 1;
            var question = number % 2 == 0
                ? GameRules.CompleteQuestion(number, versionCode, verse, wordPool, random)
                : null;
            questions.Add(question ?? GameRules.BookQuestion(number, versionCode, verse, bookTitles, random));
        }

        return new QuizDto(bibleVersionId, versionCode, questions);
    }

    public async Task<VersePuzzleDto?> CreateVersePuzzleAsync(Guid bibleVersionId, int level, CancellationToken ct = default)
    {
        level = Math.Clamp(level, 1, 3);
        var versionCode = await ActiveVersionCodeAsync(bibleVersionId, ct);
        if (versionCode is null)
            return null;

        var (min, max) = GameRules.PuzzleLength(level);
        var verse = (await RandomVersesAsync(bibleVersionId, 1, min, max, ct)).FirstOrDefault();
        if (verse is null)
            return null;

        return new VersePuzzleDto(
            new VerseRefDto(versionCode, verse.BookSlug, verse.BookTitle, verse.ChapterNumber, verse.VerseNumber),
            verse.Text,
            verse.Text.Split(' ', StringSplitOptions.RemoveEmptyEntries),
            level);
    }

    public async Task RecordAttemptAsync(Guid userId, RecordAttemptRequest request, CancellationToken ct = default)
    {
        db.GameAttempts.Add(new GameAttempt
        {
            UserId = userId,
            Game = request.Game,
            Score = request.Score,
            Total = request.Total,
            PlayedAtUtc = clock.GetUtcNow().UtcDateTime
        });
        await db.SaveChangesAsync(ct);
    }

    public async Task<AchievementsDto> GetAchievementsAsync(Guid userId, CancellationToken ct = default)
    {
        var history = await db.ReadingHistory.AsNoTracking()
            .Where(h => h.UserId == userId)
            .Select(h => new { h.BibleVersionId, h.BookId, h.ChapterNumber, h.LastReadAtUtc })
            .ToListAsync(ct);

        var attempts = await db.GameAttempts.AsNoTracking()
            .Where(a => a.UserId == userId)
            .Select(a => new { a.Game, a.Score, a.Total, a.PlayedAtUtc })
            .ToListAsync(ct);

        var booksCompleted = await CountCompletedBooksAsync(
            history.Select(h => (h.BibleVersionId, h.BookId, h.ChapterNumber)).ToList(), ct);

        var today = LocalDate(clock.GetUtcNow().UtcDateTime);
        var streak = GameRules.StreakDays(
            history.Select(h => LocalDate(h.LastReadAtUtc)).Concat(attempts.Select(a => LocalDate(a.PlayedAtUtc))),
            today);

        var chaptersRead = history.Count;
        var quizzes = attempts.Count(a => a.Game == GameKinds.Quiz);
        var correctAnswers = attempts.Where(a => a.Game == GameKinds.Quiz).Sum(a => a.Score);
        var puzzlesSolved = attempts.Count(a => a.Game == GameKinds.VersePuzzle && a.Score == a.Total);
        var memorized = attempts.Count(a => a.Game == GameKinds.Memorize && a.Score == a.Total);
        var charactersGuessed = attempts.Count(a => a.Game == GameKinds.MysteryCharacter && a.Score > 0);

        AchievementDto Item(string code, string title, string description, int progress, int goal) =>
            new(code, title, description, progress >= goal, Math.Min(progress, goal), goal);

        return new AchievementsDto(streak, new[]
        {
            Item("primeiro-capitulo", "Primeiro passo", "Leia o seu primeiro capítulo.", chaptersRead, 1),
            Item("leitor-dedicado", "Leitor dedicado", "Leia 50 capítulos.", chaptersRead, 50),
            Item("livro-completo", "Livro completo", "Leia todos os capítulos de um livro.", booksCompleted, 1),
            Item("sequencia-7", "Uma semana firme", "Leia ou jogue 7 dias seguidos.", streak, 7),
            Item("sequencia-30", "Um mês firme", "Leia ou jogue 30 dias seguidos.", streak, 30),
            Item("primeiro-quiz", "Primeiro quiz", "Termine um quiz bíblico.", quizzes, 1),
            Item("cinquenta-acertos", "50 acertos", "Acerte 50 perguntas no quiz.", correctAnswers, 50),
            Item("montador", "Montador de versículos", "Monte 10 versículos na ordem certa.", puzzlesSolved, 10),
            Item("palavra-guardada", "Palavra guardada", "Memorize 5 versículos.", memorized, 5),
            Item("detetive", "Detetive bíblico", "Descubra 10 personagens misteriosos.", charactersGuessed, 10),
        });
    }

    private async Task<int> CountCompletedBooksAsync(List<(Guid Version, Guid Book, int Chapter)> history, CancellationToken ct)
    {
        if (history.Count == 0)
            return 0;

        var readByBook = history
            .GroupBy(h => (h.Version, h.Book))
            .ToDictionary(g => g.Key, g => g.Select(h => h.Chapter).Distinct().Count());

        var versionIds = readByBook.Keys.Select(k => k.Version).Distinct().ToList();
        var bookIds = readByBook.Keys.Select(k => k.Book).Distinct().ToList();
        var chapterCounts = await db.Verses.AsNoTracking()
            .Where(v => versionIds.Contains(v.BibleVersionId) && bookIds.Contains(v.BookId))
            .GroupBy(v => new { v.BibleVersionId, v.BookId })
            .Select(g => new { g.Key.BibleVersionId, g.Key.BookId, Chapters = g.Max(v => v.ChapterNumber) })
            .ToListAsync(ct);

        return chapterCounts.Count(c =>
            readByBook.TryGetValue((c.BibleVersionId, c.BookId), out var read) && read >= c.Chapters);
    }

    private Task<string?> ActiveVersionCodeAsync(Guid bibleVersionId, CancellationToken ct) =>
        db.BibleVersions.AsNoTracking()
            .Where(v => v.Id == bibleVersionId && v.IsActive)
            .Select(v => v.Code)
            .FirstOrDefaultAsync(ct);

    private async Task<List<VerseSample>> RandomVersesAsync(Guid bibleVersionId, int take, int minLength, int maxLength, CancellationToken ct)
    {
        var rows = await db.Verses.AsNoTracking()
            .Where(v => v.BibleVersionId == bibleVersionId && v.Text.Length >= minLength && v.Text.Length <= maxLength)
            .OrderBy(_ => EF.Functions.Random())
            .Take(take)
            .Select(v => new
            {
                v.Book.Slug,
                Title = v.BibleVersion.BookTitles.Where(t => t.BookId == v.BookId).Select(t => t.Title).FirstOrDefault(),
                v.ChapterNumber,
                v.VerseNumber,
                v.Text
            })
            .ToListAsync(ct);

        return rows.Select(r => new VerseSample(r.Slug, r.Title ?? r.Slug, r.ChapterNumber, r.VerseNumber, r.Text)).ToList();
    }

    private static DateOnly LocalDate(DateTime utc) =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utc, DateTimeKind.Utc), BrazilTime));

    // A sequência de dias segue o horário de Brasília, não o UTC (senão o dia "vira" às 21h).
    private static TimeZoneInfo ResolveBrazilTime()
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo");
        }
        catch (TimeZoneNotFoundException)
        {
            return TimeZoneInfo.CreateCustomTimeZone("BRT", TimeSpan.FromHours(-3), "BRT", "BRT");
        }
    }
}

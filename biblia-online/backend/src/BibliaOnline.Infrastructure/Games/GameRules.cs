using System.Text.RegularExpressions;
using BibliaOnline.Application.Dtos;

namespace BibliaOnline.Infrastructure.Games;

public sealed record VerseSample(string BookSlug, string BookTitle, int ChapterNumber, int VerseNumber, string Text);

/// <summary>Regras puras dos jogos (sem banco), para poder testar com um Random fixo.</summary>
public static partial class GameRules
{
    public const string Blank = "_____";
    private const int MinWordLength = 5;

    // Palavras comuns demais para virar pergunta de "complete o versículo".
    private static readonly HashSet<string> StopWords = new(StringComparer.OrdinalIgnoreCase)
    {
        "porque", "quando", "sobre", "entre", "então", "também", "assim", "todos", "todas", "aquele", "aquela",
        "estes", "estas", "esses", "essas", "depois", "antes", "ainda", "estava", "disse", "dizer", "seja",
        "which", "there", "their", "shall", "about", "these", "those", "would", "could", "where", "after",
    };

    [GeneratedRegex(@"\p{L}+(?:[-']\p{L}+)*")]
    private static partial Regex WordPattern();

    public static IReadOnlyList<string> Words(string text) =>
        WordPattern().Matches(text).Select(m => m.Value).ToList();

    /// <summary>Pergunta "de qual livro é este versículo?" com 3 livros errados sorteados.</summary>
    public static QuizQuestionDto BookQuestion(int number, string versionCode, VerseSample verse, IReadOnlyList<string> allBookTitles, Random random)
    {
        var distractors = allBookTitles
            .Where(t => !string.Equals(t, verse.BookTitle, StringComparison.Ordinal))
            .OrderBy(_ => random.Next())
            .Take(3);
        var (options, correct) = Shuffle(verse.BookTitle, distractors, random);

        return new QuizQuestionDto(number, "book", "De qual livro é este versículo?", verse.Text, options, correct, Ref(versionCode, verse));
    }

    /// <summary>
    /// Pergunta "complete o versículo": esconde uma palavra significativa e oferece 3 palavras de outros versículos.
    /// Null quando o versículo não tem palavra boa ou não há distratores suficientes.
    /// </summary>
    public static QuizQuestionDto? CompleteQuestion(int number, string versionCode, VerseSample verse, IEnumerable<string> otherWords, Random random)
    {
        var candidates = Words(verse.Text).Where(IsMeaningful).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
        if (candidates.Count == 0)
            return null;

        var answer = candidates[random.Next(candidates.Count)];
        var distractors = otherWords
            .Where(IsMeaningful)
            .Where(w => !string.Equals(w, answer, StringComparison.OrdinalIgnoreCase))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(_ => random.Next())
            .Take(3)
            .ToList();
        if (distractors.Count < 3)
            return null;

        var blanked = new Regex($@"(?<!\p{{L}}){Regex.Escape(answer)}(?!\p{{L}})").Replace(verse.Text, Blank, 1);
        var (options, correct) = Shuffle(answer, distractors, random);

        return new QuizQuestionDto(number, "complete", "Qual palavra completa o versículo?", blanked, options, correct, Ref(versionCode, verse));
    }

    /// <summary>Faixa de tamanho (em caracteres) do versículo por nível do jogo de montar.</summary>
    public static (int Min, int Max) PuzzleLength(int level) => level switch
    {
        <= 1 => (25, 70),
        2 => (70, 130),
        _ => (130, 220)
    };

    /// <summary>Dias seguidos com atividade, terminando hoje ou ontem (um dia sem ler ainda não quebra a sequência de hoje).</summary>
    public static int StreakDays(IEnumerable<DateOnly> activeDays, DateOnly today)
    {
        var days = activeDays.ToHashSet();
        var cursor = days.Contains(today) ? today : today.AddDays(-1);
        var streak = 0;
        while (days.Contains(cursor))
        {
            streak++;
            cursor = cursor.AddDays(-1);
        }
        return streak;
    }

    private static bool IsMeaningful(string word) => word.Length >= MinWordLength && !StopWords.Contains(word);

    private static (IReadOnlyList<string> Options, int CorrectIndex) Shuffle(string answer, IEnumerable<string> distractors, Random random)
    {
        var options = distractors.Append(answer).OrderBy(_ => random.Next()).ToList();
        return (options, options.IndexOf(answer));
    }

    private static VerseRefDto Ref(string versionCode, VerseSample v) =>
        new(versionCode, v.BookSlug, v.BookTitle, v.ChapterNumber, v.VerseNumber);
}

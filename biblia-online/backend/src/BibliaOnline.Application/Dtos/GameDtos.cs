namespace BibliaOnline.Application.Dtos;

public record VerseRefDto(string VersionCode, string BookSlug, string BookTitle, int ChapterNumber, int VerseNumber);

/// <summary>
/// Pergunta gerada a partir do próprio texto bíblico.
/// Kind "book": de qual livro é o versículo. Kind "complete": qual palavra completa o versículo.
/// </summary>
public record QuizQuestionDto(
    int Number,
    string Kind,
    string Prompt,
    string Text,
    IReadOnlyList<string> Options,
    int CorrectIndex,
    VerseRefDto Reference);

public record QuizDto(Guid BibleVersionId, string VersionCode, IReadOnlyList<QuizQuestionDto> Questions);

/// <summary>Versículo para o jogo de montar: as palavras vêm na ordem certa e o cliente embaralha.</summary>
public record VersePuzzleDto(VerseRefDto Reference, string Text, IReadOnlyList<string> Words, int Level);

public record RecordAttemptRequest(string Game, int Score, int Total);

public record AchievementDto(string Code, string Title, string Description, bool Achieved, int Progress, int Goal);

public record AchievementsDto(int StreakDays, IReadOnlyList<AchievementDto> Items);

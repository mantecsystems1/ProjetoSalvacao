using BibliaOnline.Domain.Common;

namespace BibliaOnline.Domain.Entities;

/// <summary>Uma partida terminada de um dos jogos (quiz, montar versículo, memorizar).</summary>
public class GameAttempt : Entity
{
    public Guid UserId { get; set; }
    public UserAccount User { get; set; } = null!;

    /// <summary>"quiz", "montar", "memorizar" ou "personagem" (veja GameKinds).</summary>
    public string Game { get; set; } = string.Empty;
    public int Score { get; set; }
    public int Total { get; set; }
    public DateTime PlayedAtUtc { get; set; } = DateTime.UtcNow;
}

public static class GameKinds
{
    public const string Quiz = "quiz";
    public const string VersePuzzle = "montar";
    public const string Memorize = "memorizar";
    public const string MysteryCharacter = "personagem";

    public static readonly IReadOnlySet<string> All = new HashSet<string> { Quiz, VersePuzzle, Memorize, MysteryCharacter };
}

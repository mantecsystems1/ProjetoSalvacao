using BibliaOnline.Domain.Common;

namespace BibliaOnline.Domain.Entities;

/// <summary>
/// Desafio entre amigos: um quiz congelado (todos respondem as mesmas perguntas),
/// aberto por um link curto e com ranking dos participantes.
/// </summary>
public class Challenge : Entity
{
    /// <summary>Código curto usado no link (/desafio/{Code}).</summary>
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;

    public Guid CreatorUserId { get; set; }
    public UserAccount Creator { get; set; } = null!;

    public Guid BibleVersionId { get; set; }
    public BibleVersion BibleVersion { get; set; } = null!;

    /// <summary>Perguntas e respostas certas, em JSON. As respostas nunca vão para o cliente antes de ele responder.</summary>
    public string QuestionsJson { get; set; } = string.Empty;
    public int QuestionCount { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAtUtc { get; set; }

    public ICollection<ChallengeEntry> Entries { get; set; } = new List<ChallengeEntry>();
}

/// <summary>Participação de uma pessoa num desafio. Só vale a primeira tentativa.</summary>
public class ChallengeEntry : Entity
{
    public Guid ChallengeId { get; set; }
    public Challenge Challenge { get; set; } = null!;

    public Guid UserId { get; set; }
    public UserAccount User { get; set; } = null!;

    public int Score { get; set; }
    public int Total { get; set; }
    public DateTime PlayedAtUtc { get; set; } = DateTime.UtcNow;
}

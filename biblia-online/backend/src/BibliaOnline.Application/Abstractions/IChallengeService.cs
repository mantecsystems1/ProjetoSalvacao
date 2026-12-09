using BibliaOnline.Application.Dtos;

namespace BibliaOnline.Application.Abstractions;

public enum SubmitChallengeStatus
{
    Ok,
    NotFound,
    Expired,
    AlreadyPlayed,
    InvalidAnswers
}

public record SubmitChallengeOutcome(SubmitChallengeStatus Status, ChallengeResultDto? Result = null);

public interface IChallengeService
{
    /// <summary>Null quando a versão não existe ou não tem texto suficiente.</summary>
    Task<ChallengeSummaryDto?> CreateAsync(Guid userId, CreateChallengeRequest request, CancellationToken ct = default);
    Task<ChallengePlayDto?> GetForPlayAsync(string code, Guid? userId, CancellationToken ct = default);
    Task<SubmitChallengeOutcome> SubmitAsync(string code, Guid userId, SubmitChallengeRequest request, CancellationToken ct = default);
    Task<IReadOnlyList<ChallengeRankingItemDto>?> GetRankingAsync(string code, Guid? userId, CancellationToken ct = default);
    Task<IReadOnlyList<ChallengeSummaryDto>> GetMineAsync(Guid userId, CancellationToken ct = default);
}

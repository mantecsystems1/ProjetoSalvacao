namespace BibliaOnline.Application.Dtos;

public record CreateChallengeRequest(Guid BibleVersionId, string? Title, int QuestionCount = 10);

/// <summary>Pergunta do desafio sem a resposta certa (ela só aparece depois de responder).</summary>
public record ChallengeQuestionDto(int Number, string Kind, string Prompt, string Text, IReadOnlyList<string> Options, VerseRefDto Reference);

public record ChallengeSummaryDto(
    string Code,
    string Title,
    string VersionCode,
    string VersionName,
    string CreatedBy,
    int QuestionCount,
    int Participants,
    DateTime CreatedAtUtc,
    DateTime ExpiresAtUtc,
    bool IsExpired);

/// <summary>Desafio para jogar. MyResult vem preenchido se a pessoa logada já participou.</summary>
public record ChallengePlayDto(ChallengeSummaryDto Summary, IReadOnlyList<ChallengeQuestionDto> Questions, ChallengeResultDto? MyResult);

public record SubmitChallengeRequest(IReadOnlyList<int> Answers);

public record ChallengeResultDto(int Score, int Total, IReadOnlyList<int> CorrectIndexes, IReadOnlyList<int> Answers, int Position);

public record ChallengeRankingItemDto(int Position, string DisplayName, int Score, int Total, DateTime PlayedAtUtc, bool IsMe);

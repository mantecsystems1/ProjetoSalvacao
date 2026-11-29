using System.Security.Cryptography;
using System.Text.Json;
using BibliaOnline.Application.Abstractions;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Domain.Entities;
using BibliaOnline.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BibliaOnline.Infrastructure.Services;

public sealed class ChallengeService(AppDbContext db, IGameService games, TimeProvider clock) : IChallengeService
{
    public static readonly TimeSpan Lifetime = TimeSpan.FromDays(30);
    private const int RankingSize = 50;
    // Sem 0/O, 1/I/L: fácil de ditar e de digitar.
    private const string CodeAlphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
    private const int CodeLength = 8;

    public async Task<ChallengeSummaryDto?> CreateAsync(Guid userId, CreateChallengeRequest request, CancellationToken ct = default)
    {
        var creator = await db.Users.AsNoTracking().Where(u => u.Id == userId).Select(u => u.DisplayName).FirstOrDefaultAsync(ct);
        if (creator is null)
            return null;

        var quiz = await games.CreateQuizAsync(request.BibleVersionId, request.QuestionCount, ct);
        if (quiz is null)
            return null;

        var now = clock.GetUtcNow().UtcDateTime;
        var title = string.IsNullOrWhiteSpace(request.Title) ? $"Desafio de {creator}" : request.Title.Trim();

        for (var attempt = 0; ; attempt++)
        {
            var challenge = new Challenge
            {
                Code = NewCode(),
                Title = title,
                CreatorUserId = userId,
                BibleVersionId = request.BibleVersionId,
                QuestionsJson = JsonSerializer.Serialize(quiz.Questions),
                QuestionCount = quiz.Questions.Count,
                CreatedAtUtc = now,
                ExpiresAtUtc = now.Add(Lifetime)
            };
            db.Challenges.Add(challenge);

            try
            {
                await db.SaveChangesAsync(ct);
                return (await SummaryQuery().FirstAsync(c => c.Code == challenge.Code, ct)).ToDto(now);
            }
            catch (DbUpdateException ex) when (ex.IsUniqueViolation() && attempt < 3)
            {
                // Código repetido (muito raro): tenta outro.
                db.Entry(challenge).State = EntityState.Detached;
            }
        }
    }

    public async Task<ChallengePlayDto?> GetForPlayAsync(string code, Guid? userId, CancellationToken ct = default)
    {
        var normalized = Normalize(code);
        var row = await SummaryQuery().FirstOrDefaultAsync(c => c.Code == normalized, ct);
        if (row is null)
            return null;

        var questions = Deserialize(row.QuestionsJson);
        ChallengeResultDto? mine = null;
        if (userId.HasValue)
        {
            var entry = await db.ChallengeEntries.AsNoTracking()
                .FirstOrDefaultAsync(e => e.ChallengeId == row.Id && e.UserId == userId.Value, ct);
            if (entry is not null)
                mine = new ChallengeResultDto(entry.Score, entry.Total, questions.Select(q => q.CorrectIndex).ToList(),
                    Array.Empty<int>(), await PositionAsync(row.Id, entry, ct));
        }

        return new ChallengePlayDto(
            row.ToDto(clock.GetUtcNow().UtcDateTime),
            questions.Select(q => new ChallengeQuestionDto(q.Number, q.Kind, q.Prompt, q.Text, q.Options, q.Reference)).ToList(),
            mine);
    }

    public async Task<SubmitChallengeOutcome> SubmitAsync(string code, Guid userId, SubmitChallengeRequest request, CancellationToken ct = default)
    {
        var normalized = Normalize(code);
        var challenge = await db.Challenges.AsNoTracking().FirstOrDefaultAsync(c => c.Code == normalized, ct);
        if (challenge is null)
            return new(SubmitChallengeStatus.NotFound);

        var now = clock.GetUtcNow().UtcDateTime;
        if (challenge.ExpiresAtUtc <= now)
            return new(SubmitChallengeStatus.Expired);

        var questions = Deserialize(challenge.QuestionsJson);
        if (request.Answers.Count != questions.Count)
            return new(SubmitChallengeStatus.InvalidAnswers);

        if (await db.ChallengeEntries.AnyAsync(e => e.ChallengeId == challenge.Id && e.UserId == userId, ct))
            return new(SubmitChallengeStatus.AlreadyPlayed);

        // A nota é calculada aqui, com as respostas guardadas: o cliente não consegue inventar pontos.
        var correct = questions.Select(q => q.CorrectIndex).ToList();
        var score = correct.Where((answer, i) => request.Answers[i] == answer).Count();
        var entry = new ChallengeEntry { ChallengeId = challenge.Id, UserId = userId, Score = score, Total = questions.Count, PlayedAtUtc = now };
        db.ChallengeEntries.Add(entry);
        // Também conta para as conquistas do quiz.
        db.GameAttempts.Add(new GameAttempt { UserId = userId, Game = GameKinds.Quiz, Score = score, Total = questions.Count, PlayedAtUtc = now });

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (ex.IsUniqueViolation())
        {
            return new(SubmitChallengeStatus.AlreadyPlayed);
        }

        return new(SubmitChallengeStatus.Ok,
            new ChallengeResultDto(score, questions.Count, correct, request.Answers, await PositionAsync(challenge.Id, entry, ct)));
    }

    public async Task<IReadOnlyList<ChallengeRankingItemDto>?> GetRankingAsync(string code, Guid? userId, CancellationToken ct = default)
    {
        var normalized = Normalize(code);
        var challengeId = await db.Challenges.Where(c => c.Code == normalized).Select(c => (Guid?)c.Id).FirstOrDefaultAsync(ct);
        if (challengeId is null)
            return null;

        var rows = await db.ChallengeEntries.AsNoTracking()
            .Where(e => e.ChallengeId == challengeId)
            .OrderByDescending(e => e.Score).ThenBy(e => e.PlayedAtUtc)
            .Take(RankingSize)
            .Select(e => new { e.UserId, e.User.DisplayName, e.Score, e.Total, e.PlayedAtUtc })
            .ToListAsync(ct);

        return rows.Select((r, i) => new ChallengeRankingItemDto(i + 1, r.DisplayName, r.Score, r.Total, r.PlayedAtUtc, r.UserId == userId)).ToList();
    }

    public async Task<IReadOnlyList<ChallengeSummaryDto>> GetMineAsync(Guid userId, CancellationToken ct = default)
    {
        var now = clock.GetUtcNow().UtcDateTime;
        var rows = await SummaryQuery()
            .Where(c => c.CreatorUserId == userId || db.ChallengeEntries.Any(e => e.ChallengeId == c.Id && e.UserId == userId))
            .OrderByDescending(c => c.CreatedAtUtc)
            .Take(30)
            .ToListAsync(ct);
        return rows.Select(r => r.ToDto(now)).ToList();
    }

    /// <summary>Posição no ranking: maior nota primeiro; no empate, quem respondeu antes.</summary>
    private async Task<int> PositionAsync(Guid challengeId, ChallengeEntry entry, CancellationToken ct)
    {
        var ahead = await db.ChallengeEntries.CountAsync(e =>
            e.ChallengeId == challengeId &&
            e.Id != entry.Id &&
            (e.Score > entry.Score || (e.Score == entry.Score && e.PlayedAtUtc < entry.PlayedAtUtc)), ct);
        return ahead + 1;
    }

    private IQueryable<SummaryRow> SummaryQuery() =>
        db.Challenges.AsNoTracking().Select(c => new SummaryRow
        {
            Id = c.Id,
            Code = c.Code,
            Title = c.Title,
            CreatorUserId = c.CreatorUserId,
            VersionCode = c.BibleVersion.Code,
            VersionName = c.BibleVersion.Name,
            CreatedBy = c.Creator.DisplayName,
            QuestionCount = c.QuestionCount,
            Participants = c.Entries.Count,
            CreatedAtUtc = c.CreatedAtUtc,
            ExpiresAtUtc = c.ExpiresAtUtc,
            QuestionsJson = c.QuestionsJson
        });

    private static List<QuizQuestionDto> Deserialize(string json) =>
        JsonSerializer.Deserialize<List<QuizQuestionDto>>(json) ?? new List<QuizQuestionDto>();

    private static string Normalize(string code) => (code ?? string.Empty).Trim().ToUpperInvariant();

    private static string NewCode() =>
        string.Create(CodeLength, 0, (span, _) =>
        {
            for (var i = 0; i < span.Length; i++)
                span[i] = CodeAlphabet[RandomNumberGenerator.GetInt32(CodeAlphabet.Length)];
        });

    private sealed class SummaryRow
    {
        public Guid Id { get; init; }
        public string Code { get; init; } = string.Empty;
        public string Title { get; init; } = string.Empty;
        public Guid CreatorUserId { get; init; }
        public string VersionCode { get; init; } = string.Empty;
        public string VersionName { get; init; } = string.Empty;
        public string CreatedBy { get; init; } = string.Empty;
        public int QuestionCount { get; init; }
        public int Participants { get; init; }
        public DateTime CreatedAtUtc { get; init; }
        public DateTime ExpiresAtUtc { get; init; }
        public string QuestionsJson { get; init; } = string.Empty;

        public ChallengeSummaryDto ToDto(DateTime now) =>
            new(Code, Title, VersionCode, VersionName, CreatedBy, QuestionCount, Participants, CreatedAtUtc, ExpiresAtUtc, ExpiresAtUtc <= now);
    }
}

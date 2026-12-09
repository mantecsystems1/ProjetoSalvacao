using BibliaOnline.Application.Dtos;

namespace BibliaOnline.Application.Abstractions;

public interface IGameService
{
    Task<QuizDto?> CreateQuizAsync(Guid bibleVersionId, int count, CancellationToken ct = default);
    Task<VersePuzzleDto?> CreateVersePuzzleAsync(Guid bibleVersionId, int level, CancellationToken ct = default);

    Task RecordAttemptAsync(Guid userId, RecordAttemptRequest request, CancellationToken ct = default);
    Task<AchievementsDto> GetAchievementsAsync(Guid userId, CancellationToken ct = default);
}

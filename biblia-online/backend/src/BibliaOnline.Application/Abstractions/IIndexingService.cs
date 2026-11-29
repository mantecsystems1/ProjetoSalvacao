namespace BibliaOnline.Application.Abstractions;

public enum ReindexOutcome
{
    /// <summary>O índice foi reconstruído.</summary>
    Rebuilt,
    /// <summary>O conteúdo não mudou desde a última indexação; nada foi feito.</summary>
    UpToDate,
    /// <summary>Outra instância da API já está reindexando.</summary>
    AlreadyRunning
}

public interface IIndexingService
{
    /// <summary>Reconstrói o índice só se o conteúdo bíblico mudou desde a última indexação.</summary>
    Task<ReindexOutcome> SyncIfOutdatedAsync(CancellationToken ct = default);

    /// <summary>Reconstrói o índice sempre (uso administrativo).</summary>
    Task<ReindexOutcome> ReindexAllVersesAsync(CancellationToken ct = default);
}

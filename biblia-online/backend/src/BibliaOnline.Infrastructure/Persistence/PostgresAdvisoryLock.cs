using Microsoft.EntityFrameworkCore;

namespace BibliaOnline.Infrastructure.Persistence;

/// <summary>
/// Lock do PostgreSQL compartilhado entre as réplicas da API. Fica preso à conexão
/// aberta do DbContext e é liberado ao descartar (ou se a conexão cair).
/// Em outros provedores (SQLite nos testes) não faz nada.
/// </summary>
internal sealed class PostgresAdvisoryLock : IAsyncDisposable
{
    public const long Migrations = 7_301_001;
    public const long SearchIndex = 7_301_002;

    private readonly AppDbContext? _db;
    private readonly long _key;

    private PostgresAdvisoryLock(AppDbContext? db, long key)
    {
        _db = db;
        _key = key;
    }

    /// <summary>Espera até conseguir o lock.</summary>
    public static async Task<PostgresAdvisoryLock> AcquireAsync(AppDbContext db, long key, CancellationToken ct)
    {
        if (!db.Database.IsNpgsql())
            return new PostgresAdvisoryLock(null, key);

        await db.Database.OpenConnectionAsync(ct);
        await db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_lock({0})", new object[] { key }, ct);
        return new PostgresAdvisoryLock(db, key);
    }

    /// <summary>Tenta pegar o lock sem esperar; devolve null se outra instância já o tem.</summary>
    public static async Task<PostgresAdvisoryLock?> TryAcquireAsync(AppDbContext db, long key, CancellationToken ct)
    {
        if (!db.Database.IsNpgsql())
            return new PostgresAdvisoryLock(null, key);

        await db.Database.OpenConnectionAsync(ct);
        var acquired = await db.Database
            .SqlQueryRaw<bool>("SELECT pg_try_advisory_lock({0}) AS \"Value\"", key)
            .SingleAsync(ct);
        if (acquired)
            return new PostgresAdvisoryLock(db, key);

        await db.Database.CloseConnectionAsync();
        return null;
    }

    public async ValueTask DisposeAsync()
    {
        if (_db is null)
            return;

        try
        {
            await _db.Database.ExecuteSqlRawAsync("SELECT pg_advisory_unlock({0})", _key);
        }
        finally
        {
            await _db.Database.CloseConnectionAsync();
        }
    }
}

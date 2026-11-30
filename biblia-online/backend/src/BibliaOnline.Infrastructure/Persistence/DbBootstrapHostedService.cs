using BibliaOnline.Infrastructure.Persistence.Seed;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace BibliaOnline.Infrastructure.Persistence;

/// <summary>
/// Aplica as migrations antes da API começar a atender.
/// Um lock no PostgreSQL garante que só uma réplica migra por vez; as outras esperam.
/// A busca é sincronizada à parte, em segundo plano (SearchIndexSyncService).
/// </summary>
public sealed class DbBootstrapHostedService(
    IServiceProvider sp,
    ILogger<DbBootstrapHostedService> log) : IHostedService
{
    public async Task StartAsync(CancellationToken cancellationToken)
    {
        await using var scope = sp.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await using (await PostgresAdvisoryLock.AcquireAsync(db, PostgresAdvisoryLock.Migrations, cancellationToken))
        {
            await db.Database.MigrateAsync(cancellationToken);

            if (!await db.Languages.AnyAsync(cancellationToken))
            {
                log.LogInformation("Banco vazio: aplicando seed mínimo (domínio público / demonstração).");
                await SampleBibleSeed.ApplyAsync(db, cancellationToken);
            }
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}

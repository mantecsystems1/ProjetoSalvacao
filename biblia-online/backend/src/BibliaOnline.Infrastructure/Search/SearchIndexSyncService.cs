using BibliaOnline.Application.Abstractions;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BibliaOnline.Infrastructure.Search;

/// <summary>
/// Sincroniza o índice de busca em segundo plano depois que a API sobe.
/// Não bloqueia o startup e só reindexa quando o conteúdo mudou.
/// Com várias réplicas, só uma faz o trabalho (lock no PostgreSQL).
/// </summary>
public sealed class SearchIndexSyncService(
    IServiceProvider sp,
    IOptions<MeilisearchOptions> options,
    ILogger<SearchIndexSyncService> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!options.Value.SyncOnStartup)
            return;

        // Dá tempo para a API terminar de subir antes de começar o trabalho pesado.
        await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);

        try
        {
            await using var scope = sp.CreateAsyncScope();
            var indexing = scope.ServiceProvider.GetRequiredService<IIndexingService>();
            var outcome = await indexing.SyncIfOutdatedAsync(stoppingToken);
            log.LogInformation("Meilisearch: sincronização de startup terminou como {Outcome}.", outcome);
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
        }
        catch (Exception ex)
        {
            log.LogWarning(ex, "Falha ao sincronizar o Meilisearch; a API continua, mas a busca pode estar desatualizada.");
        }
    }
}

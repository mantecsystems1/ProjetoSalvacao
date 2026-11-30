using BibliaOnline.Domain.Entities;
using BibliaOnline.Infrastructure.Persistence;
using BibliaOnline.Infrastructure.Persistence.Seed;
using BibliaOnline.Infrastructure.Search;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace BibliaOnline.Api.Tests;

/// <summary>
/// Sobe a API inteira em memória, trocando o PostgreSQL por SQLite em memória
/// e desligando o bootstrap (migrations + Meilisearch) que roda no startup.
/// O Meilisearch aponta para uma porta fechada, então a busca responde como indisponível.
/// </summary>
public class BibliaApiFactory : WebApplicationFactory<Program>
{

    private readonly SqliteConnection _connection = new("DataSource=:memory:");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:DefaultConnection", "Host=unused");
        builder.UseSetting("Jwt:Issuer", "biblia-tests");
        builder.UseSetting("Jwt:Audience", "biblia-tests-clients");
        builder.UseSetting("Jwt:SigningKey", "chave_de_teste_com_mais_de_32_caracteres_ok");
        builder.UseSetting("Jwt:AccessTokenMinutes", "60");
        builder.UseSetting("Meilisearch:Url", "http://127.0.0.1:1");
        builder.UseSetting("Meilisearch:ApiKey", "test");
        builder.UseSetting("Meilisearch:SyncOnStartup", "false");

        builder.ConfigureServices(services =>
        {
            RemoveAll(services, typeof(DbContextOptions<AppDbContext>));
            RemoveAll(services, typeof(AppDbContext));
            foreach (var d in services.Where(d => d.ImplementationType == typeof(DbBootstrapHostedService) || d.ImplementationType == typeof(SearchIndexSyncService)).ToList())
                services.Remove(d);

            _connection.Open();
            services.AddDbContext<AppDbContext>(o => o.UseSqlite(_connection));
        });
    }

    protected override IHost CreateHost(IHostBuilder builder)
    {
        var host = base.CreateHost(builder);

        using var scope = host.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Database.EnsureCreated();
        SampleBibleSeed.ApplyAsync(db, CancellationToken.None).GetAwaiter().GetResult();
        AddExodus(db);
        SeedExtra(db);

        return host;
    }

    public static readonly Guid BookExodus = Guid.Parse("33333333-3333-3333-3333-333333333302");

    /// <summary>Êxodo com 2 capítulos, só na versão PT, para testar a navegação entre livros.</summary>
    private static void AddExodus(AppDbContext db)
    {
        db.Books.Add(new Book { Id = BookExodus, CanonicalNumber = 2, Slug = "exodus" });
        db.BookTitles.Add(new BookTitle { BibleVersionId = SampleBibleSeed.VersionPtSample, BookId = BookExodus, Title = "Êxodo" });
        db.Verses.AddRange(
            new Verse { BibleVersionId = SampleBibleSeed.VersionPtSample, BookId = BookExodus, ChapterNumber = 1, VerseNumber = 1, Text = "Estes, pois, são os nomes dos filhos de Israel." },
            new Verse { BibleVersionId = SampleBibleSeed.VersionPtSample, BookId = BookExodus, ChapterNumber = 2, VerseNumber = 1, Text = "E foi-se um homem da casa de Levi." });
        db.SaveChanges();
    }

    /// <summary>Dados extras para fixtures específicas (ex.: jogos precisam de mais livros).</summary>
    protected virtual void SeedExtra(AppDbContext db)
    {
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing)
            _connection.Dispose();
    }

    private static void RemoveAll(IServiceCollection services, Type serviceType)
    {
        foreach (var d in services.Where(d => d.ServiceType == serviceType).ToList())
            services.Remove(d);
    }
}

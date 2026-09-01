using BibliaOnline.Application.Abstractions;
using BibliaOnline.Infrastructure.Persistence;
using BibliaOnline.Infrastructure.Search;
using BibliaOnline.Infrastructure.Security;
using BibliaOnline.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace BibliaOnline.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration, IHostEnvironment environment)
    {
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));
        services.Configure<MeilisearchOptions>(configuration.GetSection(MeilisearchOptions.SectionName));

        var conn = configuration.GetConnectionString("DefaultConnection")
                   ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection não configurada.");

        services.AddDbContext<AppDbContext>(o => o.UseNpgsql(conn));

        services.AddSingleton<IJwtTokenIssuer, JwtTokenIssuer>();
        services.AddScoped<IBibleReaderService, BibleReaderService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUserLibraryService, UserLibraryService>();
        services.AddScoped<IVerseSearchService, VerseSearchService>();
        services.AddScoped<IIndexingService, IndexingService>();

        var jwt = configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>() ?? new JwtOptions();
        if (string.IsNullOrWhiteSpace(jwt.SigningKey) || jwt.SigningKey.Length < 32)
            throw new InvalidOperationException("Jwt:SigningKey deve ter pelo menos 32 caracteres.");
        if (environment.IsProduction() && IsDevelopmentSecret(jwt.SigningKey))
            throw new InvalidOperationException("Jwt:SigningKey não pode usar valor padrão de desenvolvimento em produção.");

        var meili = configuration.GetSection(MeilisearchOptions.SectionName).Get<MeilisearchOptions>() ?? new MeilisearchOptions();
        if (environment.IsProduction() && IsDevelopmentSecret(meili.ApiKey))
            throw new InvalidOperationException("Meilisearch:ApiKey não pode usar valor padrão de desenvolvimento em produção.");

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(o =>
            {
                o.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = jwt.Issuer,
                    ValidAudience = jwt.Audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SigningKey))
                };
            });

        services.AddAuthorization(options =>
        {
            options.AddPolicy("Admin", policy => policy.RequireRole("Admin"));
        });

        services.AddHostedService<DbBootstrapHostedService>();

        return services;
    }

    private static bool IsDevelopmentSecret(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return true;

        var normalized = value.Trim().ToLowerInvariant();
        return normalized.Contains("change_me", StringComparison.Ordinal) ||
               normalized.Contains("development", StringComparison.Ordinal) ||
               normalized.Contains("dev_", StringComparison.Ordinal) ||
               normalized.Contains("troque", StringComparison.Ordinal);
    }
}

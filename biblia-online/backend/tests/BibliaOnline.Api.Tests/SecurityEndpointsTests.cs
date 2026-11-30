using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Net.Http.Json;
using System.Security.Claims;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace BibliaOnline.Api.Tests;

public sealed class SecurityEndpointsTests(BibliaApiFactory factory) : IClassFixture<BibliaApiFactory>
{
    [Fact]
    public async Task Register_NeverGrantsAdmin()
    {
        var auth = await factory.CreateClient().RegisterAsync("admin@example.com");

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(auth.AccessToken);
        Assert.DoesNotContain(jwt.Claims, c => c.Type == ClaimTypes.Role);
    }

    [Fact]
    public async Task Login_GrantsAdmin_OnlyWhenFlaggedInDatabase()
    {
        var client = factory.CreateClient();
        var email = $"pastor-{Guid.NewGuid():N}@example.com";
        await client.RegisterAsync(email, "senha-do-pastor-1");

        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var user = await db.Users.SingleAsync(u => u.Email == email);
            user.IsAdmin = true;
            await db.SaveChangesAsync();
        }

        var res = await client.PostAsJsonAsync("/api/v1/auth/login", new LoginRequest(email, "senha-do-pastor-1"));
        var auth = (await res.Content.ReadFromJsonAsync<AuthResponse>())!;

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(auth.AccessToken);
        Assert.Contains(jwt.Claims, c => c.Type == ClaimTypes.Role && c.Value == "Admin");
    }

    [Fact]
    public async Task Login_ReturnsSameError_ForUnknownEmailAndWrongPassword()
    {
        var client = factory.CreateClient();
        var email = $"real-{Guid.NewGuid():N}@example.com";
        await client.RegisterAsync(email, "senha-certa-123");

        var unknown = await client.PostAsJsonAsync("/api/v1/auth/login", new LoginRequest("ninguem@example.com", "qualquer-123"));
        var wrong = await client.PostAsJsonAsync("/api/v1/auth/login", new LoginRequest(email, "senha-errada-123"));

        Assert.Equal(HttpStatusCode.Unauthorized, unknown.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, wrong.StatusCode);
        Assert.Equal(await unknown.Content.ReadAsStringAsync(), await wrong.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task Responses_CarrySecurityHeaders()
    {
        var res = await factory.CreateClient().GetAsync("/health");

        Assert.Equal("nosniff", res.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal("DENY", res.Headers.GetValues("X-Frame-Options").Single());
        Assert.Contains("frame-ancestors 'none'", res.Headers.GetValues("Content-Security-Policy").Single());
    }
}

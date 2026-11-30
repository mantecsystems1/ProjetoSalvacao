using System.Net;
using System.Net.Http.Json;
using BibliaOnline.Application.Dtos;

namespace BibliaOnline.Api.Tests;

public sealed class AuthEndpointsTests(BibliaApiFactory factory) : IClassFixture<BibliaApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Register_ReturnsTokenAndNormalizedEmail()
    {
        var res = await _client.RegisterAsync("  Maria@Example.com ");

        Assert.False(string.IsNullOrWhiteSpace(res.AccessToken));
        Assert.Equal("maria@example.com", res.User.Email);
        Assert.True(res.ExpiresAtUtc > DateTime.UtcNow);
    }

    [Fact]
    public async Task Register_Returns409_WhenEmailAlreadyExists()
    {
        var email = $"dup-{Guid.NewGuid():N}@example.com";
        await _client.RegisterAsync(email);

        var res = await _client.PostAsJsonAsync("/api/v1/auth/register", new RegisterRequest(email, "outra-senha-123", "Outro"));

        Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
    }

    [Fact]
    public async Task Register_Returns400_WhenPasswordIsTooShort()
    {
        var res = await _client.PostAsJsonAsync("/api/v1/auth/register", new RegisterRequest("curta@example.com", "123", "Nome"));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Errors_UseProblemDetails_WithMessageAndFieldErrors()
    {
        var res = await _client.PostAsJsonAsync("/api/v1/auth/register", new RegisterRequest("nao-e-email", "123", "Nome"));

        Assert.Equal("application/problem+json", res.Content.Headers.ContentType?.MediaType);
        var body = await res.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        Assert.Equal(400, body.GetProperty("status").GetInt32());
        Assert.Equal("Erro de validação.", body.GetProperty("message").GetString());
        var fields = body.GetProperty("errors").EnumerateArray().Select(e => e.GetProperty("propertyName").GetString()).ToList();
        Assert.Contains("Email", fields);
        Assert.Contains("Password", fields);
    }

    [Fact]
    public async Task Login_SucceedsWithCorrectPassword_AndFailsWithWrongOne()
    {
        var email = $"login-{Guid.NewGuid():N}@example.com";
        await _client.RegisterAsync(email, "senha-correta-123");

        var ok = await _client.PostAsJsonAsync("/api/v1/auth/login", new LoginRequest(email, "senha-correta-123"));
        var wrong = await _client.PostAsJsonAsync("/api/v1/auth/login", new LoginRequest(email, "senha-errada-123"));

        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, wrong.StatusCode);
    }
}

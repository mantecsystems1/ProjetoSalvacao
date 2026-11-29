using System.Net.Http.Headers;
using System.Net.Http.Json;
using BibliaOnline.Application.Dtos;

namespace BibliaOnline.Api.Tests;

internal static class ApiClientExtensions
{
    public static async Task<AuthResponse> RegisterAsync(this HttpClient client, string? email = null, string password = "senha-segura-123")
    {
        email ??= $"user-{Guid.NewGuid():N}@example.com";
        var res = await client.PostAsJsonAsync("/api/v1/auth/register", new RegisterRequest(email, password, "Leitor"));
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<AuthResponse>())!;
    }

    public static HttpClient Authenticated(this HttpClient client, string token)
    {
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }
}

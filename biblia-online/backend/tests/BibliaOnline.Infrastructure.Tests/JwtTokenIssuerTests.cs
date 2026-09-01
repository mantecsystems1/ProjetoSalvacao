using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using BibliaOnline.Infrastructure.Security;
using Microsoft.Extensions.Options;

namespace BibliaOnline.Infrastructure.Tests;

public sealed class JwtTokenIssuerTests
{
    [Fact]
    public void CreateAccessToken_AddsAdminRole_WhenEmailIsConfiguredAsAdmin()
    {
        var issuer = CreateIssuer("pastor@example.com");

        var token = issuer.CreateAccessToken(Guid.NewGuid(), "PASTOR@example.com", "Pastor", out var expiresAtUtc);
        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);

        Assert.True(expiresAtUtc > DateTime.UtcNow);
        Assert.Contains(jwt.Claims, claim => claim.Type == ClaimTypes.Role && claim.Value == "Admin");
    }

    [Fact]
    public void CreateAccessToken_DoesNotAddAdminRole_WhenEmailIsNotConfiguredAsAdmin()
    {
        var issuer = CreateIssuer("admin@example.com");

        var token = issuer.CreateAccessToken(Guid.NewGuid(), "reader@example.com", "Reader", out _);
        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);

        Assert.DoesNotContain(jwt.Claims, claim => claim.Type == ClaimTypes.Role && claim.Value == "Admin");
    }

    private static JwtTokenIssuer CreateIssuer(params string[] adminEmails)
    {
        return new JwtTokenIssuer(Options.Create(new JwtOptions
        {
            Issuer = "BibliaOnline.Tests",
            Audience = "BibliaOnline.Tests",
            SigningKey = "tests-signing-key-with-at-least-32-chars",
            AccessTokenMinutes = 15,
            AdminEmails = adminEmails
        }));
    }
}

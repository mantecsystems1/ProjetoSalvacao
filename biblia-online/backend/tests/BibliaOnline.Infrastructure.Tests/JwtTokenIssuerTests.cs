using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using BibliaOnline.Infrastructure.Security;
using Microsoft.Extensions.Options;

namespace BibliaOnline.Infrastructure.Tests;

public sealed class JwtTokenIssuerTests
{
    [Fact]
    public void CreateAccessToken_AddsAdminRole_WhenUserIsAdmin()
    {
        var token = CreateIssuer().CreateAccessToken(Guid.NewGuid(), "pastor@example.com", "Pastor", isAdmin: true, out var expiresAtUtc);
        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);

        Assert.True(expiresAtUtc > DateTime.UtcNow);
        Assert.Contains(jwt.Claims, claim => claim.Type == ClaimTypes.Role && claim.Value == "Admin");
    }

    [Fact]
    public void CreateAccessToken_DoesNotAddAdminRole_ForRegularUsers()
    {
        var token = CreateIssuer().CreateAccessToken(Guid.NewGuid(), "reader@example.com", "Reader", isAdmin: false, out _);
        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(token);

        Assert.DoesNotContain(jwt.Claims, claim => claim.Type == ClaimTypes.Role);
    }

    [Fact]
    public void CreateAccessToken_ExpiresAfterConfiguredMinutes()
    {
        CreateIssuer().CreateAccessToken(Guid.NewGuid(), "reader@example.com", "Reader", isAdmin: false, out var expiresAtUtc);

        Assert.InRange(expiresAtUtc, DateTime.UtcNow.AddMinutes(14), DateTime.UtcNow.AddMinutes(16));
    }

    private static JwtTokenIssuer CreateIssuer()
    {
        return new JwtTokenIssuer(Options.Create(new JwtOptions
        {
            Issuer = "BibliaOnline.Tests",
            Audience = "BibliaOnline.Tests",
            SigningKey = "tests-signing-key-with-at-least-32-chars",
            AccessTokenMinutes = 15
        }));
    }
}

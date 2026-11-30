namespace BibliaOnline.Infrastructure.Security;

public interface IJwtTokenIssuer
{
    string CreateAccessToken(Guid userId, string email, string displayName, bool isAdmin, out DateTime expiresAtUtc);
}

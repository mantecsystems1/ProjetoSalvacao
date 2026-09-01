namespace BibliaOnline.Infrastructure.Security;

public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "biblia-online";
    public string Audience { get; set; } = "biblia-online-clients";
    public string SigningKey { get; set; } = string.Empty;
    public int AccessTokenMinutes { get; set; } = 60 * 24 * 7;
    public string[] AdminEmails { get; set; } = Array.Empty<string>();
}

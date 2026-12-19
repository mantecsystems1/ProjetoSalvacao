using BibliaOnline.Application.Abstractions;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Domain.Entities;
using BibliaOnline.Infrastructure.Persistence;
using BibliaOnline.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;

namespace BibliaOnline.Infrastructure.Services;

public sealed class AuthService(AppDbContext db, IJwtTokenIssuer jwt) : IAuthService
{
    // Hash fixo usado quando o e-mail não existe, para o login levar o mesmo tempo
    // nos dois casos e não revelar quais e-mails estão cadastrados.
    private static readonly string DummyHash = BCrypt.Net.BCrypt.HashPassword("biblia-online-dummy-password");

    // Mensagem única para cadastro recusado por e-mail repetido, sem confirmar o e-mail na resposta.
    private const string RegisterRejectedMessage =
        "Não foi possível concluir o cadastro. Se você já tem conta, entre com seu e-mail e senha.";

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var normalized = request.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(u => u.Email == normalized, ct))
            throw new InvalidOperationException(RegisterRejectedMessage);

        var user = new UserAccount
        {
            Email = normalized,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            DisplayName = request.DisplayName.Trim()
        };
        db.Users.Add(user);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (ex.IsUniqueViolation())
        {
            // Dois cadastros simultâneos com o mesmo e-mail.
            throw new InvalidOperationException(RegisterRejectedMessage);
        }

        return Issue(user);
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var normalized = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == normalized, ct);

        var passwordOk = BCrypt.Net.BCrypt.Verify(request.Password, user?.PasswordHash ?? DummyHash);
        return user is not null && passwordOk ? Issue(user) : null;
    }

    private AuthResponse Issue(UserAccount user)
    {
        var token = jwt.CreateAccessToken(user.Id, user.Email, user.DisplayName, user.IsAdmin, out var exp);
        return new AuthResponse(token, exp, new UserDto(user.Id, user.Email, user.DisplayName));
    }
}

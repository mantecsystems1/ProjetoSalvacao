using BibliaOnline.Application.Abstractions;
using BibliaOnline.Api.Controllers;
using BibliaOnline.Application.Dtos;
using FluentValidation;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Mvc;

namespace BibliaOnline.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public sealed class AuthController(IAuthService auth, IValidator<RegisterRequest> registerValidator, IValidator<LoginRequest> loginValidator) : ApiControllerBase
{
    [HttpPost("register")]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest body, CancellationToken ct)
    {
        var vr = await registerValidator.ValidateAsync(body, ct);
        if (!vr.IsValid)
            return ValidationFailed(vr);

        try
        {
            var res = await auth.RegisterAsync(body, ct);
            return Ok(res);
        }
        catch (InvalidOperationException ex)
        {
            return Problem(StatusCodes.Status409Conflict, ex.Message);
        }
    }

    [HttpPost("login")]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> Login([FromBody] LoginRequest body, CancellationToken ct)
    {
        var vr = await loginValidator.ValidateAsync(body, ct);
        if (!vr.IsValid)
            return ValidationFailed(vr);

        var res = await auth.LoginAsync(body, ct);
        return res is null ? Problem(StatusCodes.Status401Unauthorized, "Credenciais inválidas.") : Ok(res);
    }
}

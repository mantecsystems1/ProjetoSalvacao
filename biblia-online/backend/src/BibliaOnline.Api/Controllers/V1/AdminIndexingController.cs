using BibliaOnline.Application.Abstractions;
using BibliaOnline.Api.Controllers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Mvc;

namespace BibliaOnline.Api.Controllers.V1;

[ApiController]
[Authorize(Policy = "Admin")]
[Route("api/v1/admin")]
public sealed class AdminIndexingController(IIndexingService indexing, ILogger<AdminIndexingController> log) : ApiControllerBase
{
    [HttpPost("search/reindex")]
    [EnableRateLimiting("admin")]
    public async Task<IActionResult> Reindex([FromHeader(Name = "X-Admin-Key")] string? adminKey, CancellationToken ct)
    {
        var expected = Environment.GetEnvironmentVariable("ADMIN_REINDEX_KEY");
        if (!string.IsNullOrWhiteSpace(expected) && !string.Equals(adminKey, expected, StringComparison.Ordinal))
        {
            log.LogWarning("Tentativa de reindexação com chave administrativa inválida por {User}.", User.Identity?.Name ?? "unknown");
            return Unauthorized();
        }

        var outcome = await indexing.ReindexAllVersesAsync(ct);
        if (outcome == ReindexOutcome.AlreadyRunning)
            return Problem(StatusCodes.Status409Conflict, "Uma reindexação já está em andamento.");

        log.LogInformation("Reindexação de busca executada por {User}.", User.Identity?.Name ?? "unknown");
        return Ok(new { ok = true });
    }
}

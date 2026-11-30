using BibliaOnline.Application.Abstractions;
using BibliaOnline.Api.Controllers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace BibliaOnline.Api.Controllers.V1;

/// <summary>Jogos gerados a partir do texto bíblico. Públicos: não precisam de login para jogar.</summary>
[ApiController]
[Route("api/v1/games")]
[EnableRateLimiting("search")]
public sealed class GamesController(IGameService games) : ApiControllerBase
{
    [HttpGet("quiz")]
    public async Task<IActionResult> Quiz([FromQuery] Guid versionId, [FromQuery] int count = 10, CancellationToken ct = default)
    {
        var quiz = await games.CreateQuizAsync(versionId, count, ct);
        return quiz is null ? Problem(StatusCodes.Status404NotFound, "Versão sem texto suficiente para o quiz.") : Ok(quiz);
    }

    [HttpGet("verse-puzzle")]
    public async Task<IActionResult> VersePuzzle([FromQuery] Guid versionId, [FromQuery] int level = 1, CancellationToken ct = default)
    {
        var puzzle = await games.CreateVersePuzzleAsync(versionId, level, ct);
        return puzzle is null ? Problem(StatusCodes.Status404NotFound, "Nenhum versículo encontrado para este nível.") : Ok(puzzle);
    }
}

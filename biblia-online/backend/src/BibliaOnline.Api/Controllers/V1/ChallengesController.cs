using BibliaOnline.Application.Abstractions;
using BibliaOnline.Application.Dtos;
using BibliaOnline.Api.Controllers;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace BibliaOnline.Api.Controllers.V1;

/// <summary>Desafio entre amigos: qualquer um vê o desafio e o ranking; criar e responder exigem login.</summary>
[ApiController]
[Route("api/v1/challenges")]
[EnableRateLimiting("search")]
public sealed class ChallengesController(IChallengeService challenges, ICurrentUser current) : ApiControllerBase
{
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create(
        [FromBody] CreateChallengeRequest body,
        [FromServices] IValidator<CreateChallengeRequest> validator,
        CancellationToken ct)
    {
        var vr = await validator.ValidateAsync(body, ct);
        if (!vr.IsValid)
            return ValidationFailed(vr);

        var created = await challenges.CreateAsync(current.UserId!.Value, body, ct);
        return created is null
            ? Problem(StatusCodes.Status404NotFound, "Versão sem texto suficiente para o desafio.")
            : CreatedAtAction(nameof(Get), new { code = created.Code }, created);
    }

    [HttpGet("{code}")]
    public async Task<IActionResult> Get(string code, CancellationToken ct)
    {
        var play = await challenges.GetForPlayAsync(code, current.UserId, ct);
        return play is null ? Problem(StatusCodes.Status404NotFound, "Desafio não encontrado.") : Ok(play);
    }

    [HttpPost("{code}/entries")]
    [Authorize]
    public async Task<IActionResult> Submit(
        string code,
        [FromBody] SubmitChallengeRequest body,
        [FromServices] IValidator<SubmitChallengeRequest> validator,
        CancellationToken ct)
    {
        var vr = await validator.ValidateAsync(body, ct);
        if (!vr.IsValid)
            return ValidationFailed(vr);

        var outcome = await challenges.SubmitAsync(code, current.UserId!.Value, body, ct);
        return outcome.Status switch
        {
            SubmitChallengeStatus.Ok => Ok(outcome.Result),
            SubmitChallengeStatus.NotFound => Problem(StatusCodes.Status404NotFound, "Desafio não encontrado."),
            SubmitChallengeStatus.Expired => Problem(StatusCodes.Status410Gone, "Este desafio já terminou."),
            SubmitChallengeStatus.AlreadyPlayed => Problem(StatusCodes.Status409Conflict, "Você já participou deste desafio."),
            _ => Problem(StatusCodes.Status400BadRequest, "Responda todas as perguntas do desafio.")
        };
    }

    [HttpGet("{code}/ranking")]
    public async Task<IActionResult> Ranking(string code, CancellationToken ct)
    {
        var ranking = await challenges.GetRankingAsync(code, current.UserId, ct);
        return ranking is null ? Problem(StatusCodes.Status404NotFound, "Desafio não encontrado.") : Ok(ranking);
    }

    [HttpGet("~/api/v1/me/challenges")]
    [Authorize]
    public async Task<IActionResult> Mine(CancellationToken ct) =>
        Ok(await challenges.GetMineAsync(current.UserId!.Value, ct));
}

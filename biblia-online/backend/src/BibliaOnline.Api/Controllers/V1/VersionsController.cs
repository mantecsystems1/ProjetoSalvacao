using BibliaOnline.Application.Abstractions;
using BibliaOnline.Api.Controllers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;

namespace BibliaOnline.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public sealed class VersionsController(IBibleReaderService bible) : ApiControllerBase
{
    [HttpGet]
    [OutputCache(PolicyName = "public-bible")]
    public async Task<IActionResult> List([FromQuery] Guid? languageId, CancellationToken ct)
        => Ok(await bible.GetVersionsAsync(languageId, ct));

    [HttpGet("by-code/{code}")]
    [OutputCache(PolicyName = "public-bible")]
    public async Task<IActionResult> ByCode(string code, CancellationToken ct)
    {
        var v = await bible.GetVersionByCodeAsync(code, ct);
        return v is null ? NotFound() : Ok(v);
    }

    [HttpGet("{versionId:guid}/books")]
    [OutputCache(PolicyName = "public-bible")]
    public async Task<IActionResult> Books(Guid versionId, CancellationToken ct)
        => Ok(await bible.GetBooksAsync(versionId, ct));
}

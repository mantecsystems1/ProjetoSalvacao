using BibliaOnline.Application.Abstractions;
using BibliaOnline.Api.Controllers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;

namespace BibliaOnline.Api.Controllers.V1;

[ApiController]
[Route("api/v1")]
public sealed class ReaderController(IBibleReaderService bible) : ApiControllerBase
{
    [HttpGet("versions/{versionId:guid}/books/{bookSlug}/chapters/{chapter:int}")]
    [OutputCache(PolicyName = "public-bible")]
    public async Task<IActionResult> Chapter(Guid versionId, string bookSlug, int chapter, CancellationToken ct)
    {
        var dto = await bible.GetChapterAsync(versionId, bookSlug, chapter, ct);
        return dto is null ? NotFound() : Ok(dto);
    }
}

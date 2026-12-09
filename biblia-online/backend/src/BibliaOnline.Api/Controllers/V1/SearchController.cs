using BibliaOnline.Application.Abstractions;
using BibliaOnline.Api.Controllers;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Mvc;

namespace BibliaOnline.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public sealed class SearchController(IVerseSearchService search) : ApiControllerBase
{
    [HttpGet]
    [EnableRateLimiting("search")]
    public async Task<IActionResult> Query([FromQuery] string q, [FromQuery] Guid? versionId, [FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
        => Ok(await search.SearchAsync(q, versionId, page, pageSize, ct));
}

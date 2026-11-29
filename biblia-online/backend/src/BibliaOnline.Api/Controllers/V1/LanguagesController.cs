using BibliaOnline.Application.Abstractions;
using BibliaOnline.Api.Controllers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;

namespace BibliaOnline.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public sealed class LanguagesController(IBibleReaderService bible) : ApiControllerBase
{
    [HttpGet]
    [OutputCache(PolicyName = "public-bible")]
    public async Task<IActionResult> List(CancellationToken ct)
        => Ok(await bible.GetLanguagesAsync(ct));
}

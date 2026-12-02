
using FleetControl.Api.Application.DTOs.Litologias;
using FleetControl.Api.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FleetControl.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LitologiasController : ControllerBase
{
    private readonly ILitologiaService _service;

    public LitologiasController(ILitologiaService service)
    {
        _service = service;
    }

    // GET: api/litologias
    [HttpGet]
    public async Task<ActionResult<IEnumerable<LitologiaResponse>>> GetLitologias()
    {
        var litologias = await _service.ListarAsync();

        return Ok(litologias);
    }

    // GET: api/litologias/1
    [HttpGet("{id:long}")]
    public async Task<ActionResult<LitologiaResponse>> GetLitologia(long id)
    {
        var litologia = await _service.BuscarPorIdAsync(id);

        if (litologia is null)
            return NotFound();

        return Ok(litologia);
    }

    // POST: api/litologias
    [HttpPost]
    public async Task<ActionResult<LitologiaResponse>> CriarLitologia(
        CriarLitologiaRequest request)
    {
        var litologia = await _service.CriarAsync(request);

        return CreatedAtAction(
            nameof(GetLitologia),
            new { id = litologia.Id },
            litologia);
    }
}

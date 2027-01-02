
using FleetControl.Api.Application.DTOs.Viagens;
using FleetControl.Api.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace FleetControl.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ViagensController : ControllerBase
{
    private readonly IViagemService _service;

    public ViagensController(IViagemService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ViagemResponse>>> GetViagens()
    {
        var viagens = await _service.ListarAsync();
        return Ok(viagens);
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ViagemResponse>> GetViagem(long id)
    {
        var viagem = await _service.BuscarPorIdAsync(id);

        if (viagem is null)
            return NotFound();

        return Ok(viagem);
    }

    [HttpPost]
    public async Task<ActionResult<ViagemResponse>> CriarViagem(
        [FromBody] CriarViagemRequest request)
    {
        var viagem = await _service.CriarAsync(request);

        return CreatedAtAction(
            nameof(GetViagem),
            new { id = viagem.Id },
            viagem);
    }

[HttpPatch("{id:long}/finalizar")]
public async Task<ActionResult<ViagemResponse>> FinalizarViagem(
    long id,
    [FromBody] FinalizarViagemRequest request)
{
    var viagem = await _service.FinalizarAsync(
        id,
        request.Fim);

    return Ok(viagem);
}


[HttpPatch("{id:long}")]
public async Task<ActionResult<ViagemResponse>> EditarViagem(
    long id,
    [FromBody] EditarViagemRequest request)
{
    var viagem = await _service.EditarAsync(id, request);
    return Ok(viagem);
}


[Authorize(Roles = "Admin")]
[HttpPatch("{id:long}/cancelar")]
public async Task<ActionResult<ViagemResponse>> CancelarViagem(
    long id,
    [FromBody] CancelarViagemRequest request)
{
    var viagem = await _service.CancelarAsync(id, request);

    return Ok(viagem);
}




}

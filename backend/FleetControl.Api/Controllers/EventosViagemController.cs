
using FleetControl.Api.Application.DTOs.EventosViagem;
using FleetControl.Api.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FleetControl.Api.Controllers;

[ApiController]
[Route("api/eventos-viagem")]
public class EventosViagemController : ControllerBase
{
    private readonly IEventoViagemService _service;

    public EventosViagemController(IEventoViagemService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<EventoViagemResponse>>> GetEventos()
    {
        var eventos = await _service.ListarAsync();
        return Ok(eventos);
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<EventoViagemResponse>> GetEvento(long id)
    {
        var evento = await _service.BuscarPorIdAsync(id);

        if (evento is null)
            return NotFound();

        return Ok(evento);
    }

    [HttpPost]
    public async Task<ActionResult<EventoViagemResponse>> CriarEvento(
        [FromBody] CriarEventoViagemRequest request)
    {
        var evento = await _service.CriarAsync(request);

        return CreatedAtAction(
            nameof(GetEvento),
            new { id = evento.Id },
            evento);
    }
}


using FleetControl.Api.Application.DTOs.Locacoes;
using FleetControl.Api.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FleetControl.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LocacoesController : ControllerBase
{
    private readonly ILocacaoService _service;

    public LocacoesController(ILocacaoService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<LocacaoResponse>>> GetLocacoes()
    {
        var locacoes = await _service.ListarAsync();
        return Ok(locacoes);
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<LocacaoResponse>> GetLocacao(long id)
    {
        var locacao = await _service.BuscarPorIdAsync(id);

        if (locacao is null)
            return NotFound();

        return Ok(locacao);
    }

    [HttpPost]
    public async Task<ActionResult<LocacaoResponse>> CriarLocacao(
        [FromBody] CriarLocacaoRequest request)
    {
        var locacao = await _service.CriarAsync(request);

        return CreatedAtAction(
            nameof(GetLocacao),
            new { id = locacao.Id },
            locacao
        );
    }
}

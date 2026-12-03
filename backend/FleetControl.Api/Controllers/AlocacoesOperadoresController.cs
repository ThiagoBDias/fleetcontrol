
using FleetControl.Api.Application.DTOs.AlocacoesOperadores;
using FleetControl.Api.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FleetControl.Api.Controllers;

[ApiController]
[Route("api/alocacoes-operadores")]
public class AlocacoesOperadoresController : ControllerBase
{
    private readonly IAlocacaoOperadorService _service;

    public AlocacoesOperadoresController(
        IAlocacaoOperadorService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<AlocacaoOperadorResponse>>> GetAlocacoes()
    {
        var alocacoes = await _service.ListarAsync();

        return Ok(alocacoes);
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<AlocacaoOperadorResponse>> GetAlocacao(long id)
    {
        var alocacao = await _service.BuscarPorIdAsync(id);

        if (alocacao is null)
            return NotFound();

        return Ok(alocacao);
    }

    [HttpPost]
    public async Task<ActionResult<AlocacaoOperadorResponse>> CriarAlocacao(
        [FromBody] CriarAlocacaoOperadorRequest request)
    {
        var alocacao = await _service.CriarAsync(request);

        return CreatedAtAction(
            nameof(GetAlocacao),
            new { id = alocacao.Id },
            alocacao);
    }
}

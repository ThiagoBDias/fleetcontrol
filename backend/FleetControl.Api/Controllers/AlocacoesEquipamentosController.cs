
using FleetControl.Api.Application.DTOs.AlocacoesEquipamentos;
using FleetControl.Api.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FleetControl.Api.Controllers;

[ApiController]
[Route("api/alocacoes-equipamentos")]
public class AlocacoesEquipamentosController : ControllerBase
{
    private readonly IAlocacaoEquipamentoService _service;

    public AlocacoesEquipamentosController(
        IAlocacaoEquipamentoService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<AlocacaoEquipamentoResponse>>> GetAlocacoes()
    {
        var alocacoes = await _service.ListarAsync();
        return Ok(alocacoes);
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<AlocacaoEquipamentoResponse>> GetAlocacao(long id)
    {
        var alocacao = await _service.BuscarPorIdAsync(id);

        if (alocacao is null)
            return NotFound();

        return Ok(alocacao);
    }

    [HttpPost]
    public async Task<ActionResult<AlocacaoEquipamentoResponse>> CriarAlocacao(
        [FromBody] CriarAlocacaoEquipamentoRequest request)
    {
        var alocacao = await _service.CriarAsync(request);

        return CreatedAtAction(
            nameof(GetAlocacao),
            new { id = alocacao.Id },
            alocacao);
    }
}

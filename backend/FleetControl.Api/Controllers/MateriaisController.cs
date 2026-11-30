
using FleetControl.Api.Application.DTOs.Materiais;
using FleetControl.Api.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FleetControl.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MateriaisController : ControllerBase
{
    private readonly IMaterialService _service;

    public MateriaisController(IMaterialService service)
    {
        _service = service;
    }

    // GET: api/materiais
    [HttpGet]
    public async Task<ActionResult<IEnumerable<MaterialResponse>>> GetMateriais()
    {
        var materiais = await _service.ListarAsync();

        return Ok(materiais);
    }

    // GET: api/materiais/1
    [HttpGet("{id:long}")]
    public async Task<ActionResult<MaterialResponse>> GetMaterial(long id)
    {
        var material = await _service.BuscarPorIdAsync(id);

        if (material is null)
            return NotFound();

        return Ok(material);
    }

    // POST: api/materiais
    [HttpPost]
    public async Task<ActionResult<MaterialResponse>> CriarMaterial(
        CriarMaterialRequest request)
    {
        var material = await _service.CriarAsync(request);

        return CreatedAtAction(
            nameof(GetMaterial),
            new { id = material.Id },
            material);
    }
}

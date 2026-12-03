
using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.AlocacoesOperadores;

public class CriarAlocacaoOperadorRequest
{
    [Range(1, long.MaxValue)]
    public long OperadorId { get; set; }

    [Range(1, long.MaxValue)]
    public long EquipamentoId { get; set; }

    public DateTime Inicio { get; set; }

    public DateTime? Fim { get; set; }
}

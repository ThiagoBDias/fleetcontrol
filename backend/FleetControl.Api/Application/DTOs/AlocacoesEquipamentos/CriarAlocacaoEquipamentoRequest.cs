
using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.AlocacoesEquipamentos;

public class CriarAlocacaoEquipamentoRequest
{
    [Range(1, long.MaxValue)]
    public long LocacaoId { get; set; }

    [Range(1, long.MaxValue)]
    public long EquipamentoId { get; set; }

    [Required]
    [StringLength(20)]
    public string Funcao { get; set; } = string.Empty;

    public DateTime Inicio { get; set; }

    public DateTime? Fim { get; set; }
}

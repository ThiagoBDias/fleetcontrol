
using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.Locacoes;

public class CriarLocacaoRequest
{
    [Range(1, long.MaxValue)]
    public long MinaId { get; set; }

    [Required]
    [StringLength(100)]
    public string Codigo { get; set; } = string.Empty;

    [Range(1, long.MaxValue)]
    public long OrigemPoligonoId { get; set; }

    [Range(1, long.MaxValue)]
    public long DestinoPoligonoId { get; set; }

    [Required]
    public DateTime Inicio { get; set; }

    public DateTime? Fim { get; set; }
}

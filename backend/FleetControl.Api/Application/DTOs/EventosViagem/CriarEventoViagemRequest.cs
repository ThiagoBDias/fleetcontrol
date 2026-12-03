
using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.EventosViagem;

public class CriarEventoViagemRequest
{
    [Range(1, long.MaxValue)]
    public long ViagemId { get; set; }

    [Required]
    [StringLength(50)]
    public string TipoEvento { get; set; } = string.Empty;

    public DateTime DataHora { get; set; }

    [Range(typeof(decimal), "-90", "90")]
    public decimal? Latitude { get; set; }

    [Range(typeof(decimal), "-180", "180")]
    public decimal? Longitude { get; set; }

    [Range(1, long.MaxValue)]
    public long? PoligonoId { get; set; }

    [Range(1, long.MaxValue)]
    public long? OperadorId { get; set; }

    [Range(1, long.MaxValue)]
    public long? EquipamentoId { get; set; }

    public string? Observacao { get; set; }
}

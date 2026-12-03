
using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.Viagens;

public class CriarViagemRequest
{
    [Range(1, long.MaxValue)]
    public long LocacaoId { get; set; }

    [Range(1, long.MaxValue)]
    public long AlocacaoEquipamentoId { get; set; }

    [Range(1, long.MaxValue)]
    public long OrigemPoligonoId { get; set; }

    [Range(1, long.MaxValue)]
    public long DestinoPoligonoId { get; set; }

    [Range(1, long.MaxValue)]
    public long? LitologiaId { get; set; }

    [Range(1, long.MaxValue)]
    public long? EquipamentoCargaId { get; set; }

    [Range(typeof(decimal), "0", "999999999")]
    public decimal? Massa { get; set; }

    public DateTime Inicio { get; set; }
}

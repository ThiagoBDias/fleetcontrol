
using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.Viagens;

public class EditarViagemRequest
{
    [Range(typeof(decimal), "0", "999999999")]
    public decimal? Massa { get; set; }

    [Range(1, long.MaxValue)]
    public long? LitologiaId { get; set; }
}


using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.Materiais;

public class CriarMaterialRequest
{
    [Range(1, long.MaxValue)]
    public long MinaId { get; set; }

    [Required]
    [StringLength(150)]
    public string Nome { get; set; } = string.Empty;
}

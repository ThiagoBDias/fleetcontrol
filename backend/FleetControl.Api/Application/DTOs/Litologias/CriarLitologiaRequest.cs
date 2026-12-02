
using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.Litologias;

public class CriarLitologiaRequest
{
    [Range(1, long.MaxValue)]
    public long MinaId { get; set; }

    [Range(1, long.MaxValue)]
    public long MaterialId { get; set; }

    [Required]
    [StringLength(150)]
    public string Nome { get; set; } = string.Empty;

    [StringLength(100)]
    public string? Tipo { get; set; }
}

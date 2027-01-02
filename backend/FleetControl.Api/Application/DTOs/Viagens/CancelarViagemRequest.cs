
using System.ComponentModel.DataAnnotations;

namespace FleetControl.Api.Application.DTOs.Viagens;

public class CancelarViagemRequest
{
    [Required(ErrorMessage = "A justificativa é obrigatória.")]
    [MinLength(10, ErrorMessage = "A justificativa deve ter pelo menos 10 caracteres.")]
    [MaxLength(1000, ErrorMessage = "A justificativa deve ter no máximo 1000 caracteres.")]
    public string Justificativa { get; set; } = string.Empty;
}

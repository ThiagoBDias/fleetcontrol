
namespace FleetControl.Api.Application.DTOs.Litologias;

public class LitologiaResponse
{
    public long Id { get; set; }

    public long MinaId { get; set; }

    public long MaterialId { get; set; }

    public string Nome { get; set; } = string.Empty;

    public string? Tipo { get; set; }

    public bool Ativo { get; set; }

    public DateTime CriadoEm { get; set; }
}

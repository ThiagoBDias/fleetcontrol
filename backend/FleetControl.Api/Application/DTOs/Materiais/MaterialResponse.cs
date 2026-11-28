
namespace FleetControl.Api.Application.DTOs.Materiais;

public class MaterialResponse
{
    public long Id { get; set; }

    public long MinaId { get; set; }

    public string Nome { get; set; } = string.Empty;

    public bool Ativo { get; set; }

    public DateTime CriadoEm { get; set; }
}


namespace FleetControl.Api.Domain.Entities;

public class AuditoriaViagem
{
    public long Id { get; set; }

    public long ViagemId { get; set; }

    public string Acao { get; set; } = string.Empty;

    public string Usuario { get; set; } = string.Empty;

    public string? DadosAnteriores { get; set; }

    public string? DadosNovos { get; set; }

    public string? Justificativa { get; set; }

    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;

    public Viagem Viagem { get; set; } = null!;
}

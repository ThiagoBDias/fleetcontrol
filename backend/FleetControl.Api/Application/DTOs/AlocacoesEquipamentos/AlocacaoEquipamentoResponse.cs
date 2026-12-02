
namespace FleetControl.Api.Application.DTOs.AlocacoesEquipamentos;

public class AlocacaoEquipamentoResponse
{
    public long Id { get; set; }

    public long LocacaoId { get; set; }

    public long EquipamentoId { get; set; }

    public string Funcao { get; set; } = string.Empty;

    public DateTime Inicio { get; set; }

    public DateTime? Fim { get; set; }

    public string? MotivoSaida { get; set; }

    public DateTime CriadoEm { get; set; }
}

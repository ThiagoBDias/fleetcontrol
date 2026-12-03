
namespace FleetControl.Api.Application.DTOs.AlocacoesOperadores;

public class AlocacaoOperadorResponse
{
    public long Id { get; set; }

    public long OperadorId { get; set; }

    public long EquipamentoId { get; set; }

    public DateTime Inicio { get; set; }

    public DateTime? Fim { get; set; }

    public string? MotivoSaida { get; set; }

    public DateTime CriadoEm { get; set; }
}

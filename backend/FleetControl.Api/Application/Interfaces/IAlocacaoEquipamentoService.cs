
using FleetControl.Api.Application.DTOs.AlocacoesEquipamentos;

namespace FleetControl.Api.Application.Interfaces;

public interface IAlocacaoEquipamentoService
{
    Task<IEnumerable<AlocacaoEquipamentoResponse>> ListarAsync();

    Task<AlocacaoEquipamentoResponse?> BuscarPorIdAsync(long id);

    Task<AlocacaoEquipamentoResponse> CriarAsync(
        CriarAlocacaoEquipamentoRequest request);
}


using FleetControl.Api.Application.DTOs.AlocacoesOperadores;

namespace FleetControl.Api.Application.Interfaces;

public interface IAlocacaoOperadorService
{
    Task<IEnumerable<AlocacaoOperadorResponse>> ListarAsync();

    Task<AlocacaoOperadorResponse?> BuscarPorIdAsync(long id);

    Task<AlocacaoOperadorResponse> CriarAsync(
        CriarAlocacaoOperadorRequest request);
}

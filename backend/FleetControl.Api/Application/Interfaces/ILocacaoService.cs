
using FleetControl.Api.Application.DTOs.Locacoes;

namespace FleetControl.Api.Application.Interfaces;

public interface ILocacaoService
{
    Task<IEnumerable<LocacaoResponse>> ListarAsync();

    Task<LocacaoResponse?> BuscarPorIdAsync(long id);

    Task<LocacaoResponse> CriarAsync(CriarLocacaoRequest request);
}

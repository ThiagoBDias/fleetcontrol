
using FleetControl.Api.Application.DTOs.Viagens;

namespace FleetControl.Api.Application.Interfaces;

public interface IViagemService
{
    Task<IEnumerable<ViagemResponse>> ListarAsync();

    Task<ViagemResponse?> BuscarPorIdAsync(long id);

    Task<ViagemResponse> CriarAsync(
        CriarViagemRequest request);

    Task<ViagemResponse> FinalizarAsync(
        long id,
        DateTime fim);
    Task<ViagemResponse> EditarAsync(
    long id,
    EditarViagemRequest request);

    Task<ViagemResponse> CancelarAsync(
    long id,
    CancelarViagemRequest request);
}

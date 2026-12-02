
using FleetControl.Api.Application.DTOs.Litologias;

namespace FleetControl.Api.Application.Interfaces;

public interface ILitologiaService
{
    Task<IEnumerable<LitologiaResponse>> ListarAsync();

    Task<LitologiaResponse?> BuscarPorIdAsync(long id);

    Task<LitologiaResponse> CriarAsync(
        CriarLitologiaRequest request);
}

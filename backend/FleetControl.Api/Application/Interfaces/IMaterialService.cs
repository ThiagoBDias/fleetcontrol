
using FleetControl.Api.Application.DTOs.Materiais;

namespace FleetControl.Api.Application.Interfaces;

public interface IMaterialService
{
    Task<IEnumerable<MaterialResponse>> ListarAsync();

    Task<MaterialResponse?> BuscarPorIdAsync(long id);

    Task<MaterialResponse> CriarAsync(
        CriarMaterialRequest request);
}

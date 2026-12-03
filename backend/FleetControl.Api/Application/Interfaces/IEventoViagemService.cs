
using FleetControl.Api.Application.DTOs.EventosViagem;

namespace FleetControl.Api.Application.Interfaces;

public interface IEventoViagemService
{
    Task<IEnumerable<EventoViagemResponse>> ListarAsync();

    Task<EventoViagemResponse?> BuscarPorIdAsync(long id);

    Task<EventoViagemResponse> CriarAsync(
        CriarEventoViagemRequest request);
}

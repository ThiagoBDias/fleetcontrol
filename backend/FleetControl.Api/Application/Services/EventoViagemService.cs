
using FleetControl.Api.Application.DTOs.EventosViagem;
using FleetControl.Api.Application.Exceptions;
using FleetControl.Api.Application.Interfaces;
using FleetControl.Api.Domain.Entities;
using FleetControl.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FleetControl.Api.Application.Services;

public class EventoViagemService : IEventoViagemService
{
    private readonly FleetControlDbContext _context;

    public EventoViagemService(FleetControlDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<EventoViagemResponse>> ListarAsync()
    {
        return await _context.EventosViagem
            .AsNoTracking()
            .OrderByDescending(e => e.DataHora)
            .Select(e => new EventoViagemResponse
            {
                Id = e.Id,
                ViagemId = e.ViagemId,
                TipoEvento = e.TipoEvento,
                DataHora = e.DataHora,
                Latitude = e.Latitude,
                Longitude = e.Longitude,
                PoligonoId = e.PoligonoId,
                OperadorId = e.OperadorId,
                EquipamentoId = e.EquipamentoId,
                Observacao = e.Observacao,
                CriadoEm = e.CriadoEm
            })
            .ToListAsync();
    }

    public async Task<EventoViagemResponse?> BuscarPorIdAsync(long id)
    {
        return await _context.EventosViagem
            .AsNoTracking()
            .Where(e => e.Id == id)
            .Select(e => new EventoViagemResponse
            {
                Id = e.Id,
                ViagemId = e.ViagemId,
                TipoEvento = e.TipoEvento,
                DataHora = e.DataHora,
                Latitude = e.Latitude,
                Longitude = e.Longitude,
                PoligonoId = e.PoligonoId,
                OperadorId = e.OperadorId,
                EquipamentoId = e.EquipamentoId,
                Observacao = e.Observacao,
                CriadoEm = e.CriadoEm
            })
            .FirstOrDefaultAsync();
    }

    public async Task<EventoViagemResponse> CriarAsync(
        CriarEventoViagemRequest request)
    {
      var tipo = request.TipoEvento?.Trim();
var observacao = request.Observacao?.Trim();

string[] tiposPermitidos =
{
    "MOVIMENTANDO_VAZIO",
    "CARREGANDO",
    "MOVIMENTANDO_CHEIO",
    "BASCULANDO"
};

if (string.IsNullOrWhiteSpace(tipo) ||
    !tiposPermitidos.Contains(tipo, StringComparer.Ordinal))
{
    throw new BusinessRuleException(
        "Tipo de evento inválido. Valores permitidos: " +
        string.Join(", ", tiposPermitidos));
}

        if (request.DataHora == default ||
            request.DataHora.Kind != DateTimeKind.Utc)
            throw new BusinessRuleException(
                "Informe uma data e hora válidas em UTC.");

        if (request.Latitude.HasValue != request.Longitude.HasValue)
            throw new BusinessRuleException(
                "Latitude e longitude devem ser informadas juntas.");

        if (request.Latitude.HasValue)
        {
            if (request.Latitude.Value < -90 ||
                request.Latitude.Value > 90 ||
                request.Longitude!.Value < -180 ||
                request.Longitude.Value > 180)
                throw new BusinessRuleException(
                    "Coordenadas geográficas inválidas.");

            if (decimal.Round(request.Latitude.Value, 7) !=
                    request.Latitude.Value ||
                decimal.Round(request.Longitude.Value, 7) !=
                    request.Longitude.Value)
                throw new BusinessRuleException(
                    "As coordenadas devem ter no máximo 7 casas decimais.");
        }

        var viagem = await _context.Viagens
            .AsNoTracking()
            .Where(v => v.Id == request.ViagemId)
            .Select(v => new
            {
                v.Id,
                v.Inicio,
                v.Fim,
                MinaId = v.Locacao.MinaId
            })
            .FirstOrDefaultAsync();

        if (viagem is null)
            throw new BusinessRuleException(
                "Viagem não encontrada.");

        if (request.DataHora < viagem.Inicio ||
            (viagem.Fim.HasValue &&
             request.DataHora > viagem.Fim.Value))
            throw new BusinessRuleException(
                "A data do evento está fora do período da viagem.");

        
var ultimoEvento = await _context.EventosViagem
    .AsNoTracking()
    .Where(e => e.ViagemId == request.ViagemId)
    .OrderByDescending(e => e.DataHora)
    .ThenByDescending(e => e.Id)
    .Select(e => new
    {
        e.TipoEvento,
        e.DataHora
    })
    .FirstOrDefaultAsync();

var proximoTipo = ultimoEvento?.TipoEvento switch
{
    null => "MOVIMENTANDO_VAZIO",
    "MOVIMENTANDO_VAZIO" => "CARREGANDO",
    "CARREGANDO" => "MOVIMENTANDO_CHEIO",
    "MOVIMENTANDO_CHEIO" => "BASCULANDO",
    "BASCULANDO" => "MOVIMENTANDO_VAZIO",
    _ => throw new BusinessRuleException(
        "O último evento possui um tipo inválido.")
};

if (tipo != proximoTipo)
{
    throw new BusinessRuleException(
        $"Sequência inválida. O próximo evento permitido é {proximoTipo}.");
}

if (ultimoEvento is not null &&
    request.DataHora <= ultimoEvento.DataHora)
{
    throw new BusinessRuleException(
        "O novo evento deve ocorrer após o evento anterior.");
}


        if (request.PoligonoId.HasValue)
        {
            var poligonoValido = await _context.Poligonos
                .AnyAsync(p =>
                    p.Id == request.PoligonoId.Value &&
                    p.MinaId == viagem.MinaId);

            if (!poligonoValido)
                throw new BusinessRuleException(
                    "Polígono não encontrado na mina da viagem.");
        }

        if (request.OperadorId.HasValue)
        {
            var operadorValido = await _context.Operadores
                .AnyAsync(o =>
                    o.Id == request.OperadorId.Value &&
                    o.MinaId == viagem.MinaId);

            if (!operadorValido)
                throw new BusinessRuleException(
                    "Operador não encontrado na mina da viagem.");
        }

        if (request.EquipamentoId.HasValue)
        {
            var equipamentoValido = await _context.Equipamentos
                .AnyAsync(e =>
                    e.Id == request.EquipamentoId.Value &&
                    e.MinaId == viagem.MinaId);

            if (!equipamentoValido)
                throw new BusinessRuleException(
                    "Equipamento não encontrado na mina da viagem.");
        }

        var evento = new EventoViagem
        {
            ViagemId = request.ViagemId,
            TipoEvento = tipo!,
            DataHora = request.DataHora,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            PoligonoId = request.PoligonoId,
            OperadorId = request.OperadorId,
            EquipamentoId = request.EquipamentoId,
            Observacao = string.IsNullOrWhiteSpace(observacao)
                ? null
                : observacao,
            CriadoEm = DateTime.UtcNow
        };

        _context.EventosViagem.Add(evento);
        await _context.SaveChangesAsync();

        return new EventoViagemResponse
        {
            Id = evento.Id,
            ViagemId = evento.ViagemId,
            TipoEvento = evento.TipoEvento,
            DataHora = evento.DataHora,
            Latitude = evento.Latitude,
            Longitude = evento.Longitude,
            PoligonoId = evento.PoligonoId,
            OperadorId = evento.OperadorId,
            EquipamentoId = evento.EquipamentoId,
            Observacao = evento.Observacao,
            CriadoEm = evento.CriadoEm
        };
    }
}

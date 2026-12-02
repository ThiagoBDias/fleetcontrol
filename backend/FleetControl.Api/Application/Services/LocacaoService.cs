
using FleetControl.Api.Application.DTOs.Locacoes;
using FleetControl.Api.Application.Exceptions;
using FleetControl.Api.Application.Interfaces;
using FleetControl.Api.Domain.Entities;
using FleetControl.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FleetControl.Api.Application.Services;

public class LocacaoService : ILocacaoService
{
    private readonly FleetControlDbContext _context;

    public LocacaoService(FleetControlDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<LocacaoResponse>> ListarAsync()
    {
        return await _context.Locacoes
            .AsNoTracking()
            .Select(l => new LocacaoResponse
            {
                Id = l.Id,
                MinaId = l.MinaId,
                Codigo = l.Codigo,
                OrigemPoligonoId = l.OrigemPoligonoId,
                DestinoPoligonoId = l.DestinoPoligonoId,
                Inicio = l.Inicio,
                Fim = l.Fim,
                Status = l.Status,
                CriadoEm = l.CriadoEm
            })
            .ToListAsync();
    }

    public async Task<LocacaoResponse?> BuscarPorIdAsync(long id)
    {
        return await _context.Locacoes
            .AsNoTracking()
            .Where(l => l.Id == id)
            .Select(l => new LocacaoResponse
            {
                Id = l.Id,
                MinaId = l.MinaId,
                Codigo = l.Codigo,
                OrigemPoligonoId = l.OrigemPoligonoId,
                DestinoPoligonoId = l.DestinoPoligonoId,
                Inicio = l.Inicio,
                Fim = l.Fim,
                Status = l.Status,
                CriadoEm = l.CriadoEm
            })
            .FirstOrDefaultAsync();
    }

    public async Task<LocacaoResponse> CriarAsync(
        CriarLocacaoRequest request)
    {
        var codigo = request.Codigo?.Trim();

        if (string.IsNullOrWhiteSpace(codigo))
            throw new BusinessRuleException(
                "O código da locação é obrigatório.");

        if (request.Inicio == default)
            throw new BusinessRuleException(
                "A data de início é obrigatória.");

        if (request.Inicio.Kind != DateTimeKind.Utc)
            throw new BusinessRuleException(
                "A data de início deve estar em UTC.");

        if (request.Fim.HasValue)
        {
            if (request.Fim.Value.Kind != DateTimeKind.Utc)
                throw new BusinessRuleException(
                    "A data de término deve estar em UTC.");

            if (request.Fim.Value < request.Inicio)
                throw new BusinessRuleException(
                    "A data de término não pode ser anterior ao início.");
        }

        if (request.OrigemPoligonoId == request.DestinoPoligonoId)
            throw new BusinessRuleException(
                "Origem e destino devem ser polígonos diferentes.");

        var minaExiste = await _context.Minas
            .AnyAsync(m => m.Id == request.MinaId);

        if (!minaExiste)
            throw new BusinessRuleException(
                "Mina não encontrada.");

        var origemValida = await _context.Poligonos
            .AnyAsync(p =>
                p.Id == request.OrigemPoligonoId &&
                p.MinaId == request.MinaId);

        if (!origemValida)
            throw new BusinessRuleException(
                "Polígono de origem não encontrado nesta mina.");

        var destinoValido = await _context.Poligonos
            .AnyAsync(p =>
                p.Id == request.DestinoPoligonoId &&
                p.MinaId == request.MinaId);

        if (!destinoValido)
            throw new BusinessRuleException(
                "Polígono de destino não encontrado nesta mina.");

        var codigoExiste = await _context.Locacoes
            .AnyAsync(l =>
                l.MinaId == request.MinaId &&
                l.Codigo == codigo);

        if (codigoExiste)
            throw new ConflictException(
                "Já existe uma locação com esse código nesta mina.");

        var locacao = new Locacao
        {
            MinaId = request.MinaId,
            Codigo = codigo!,
            OrigemPoligonoId = request.OrigemPoligonoId,
            DestinoPoligonoId = request.DestinoPoligonoId,
            Inicio = request.Inicio,
            Fim = request.Fim,
            Status = "ATIVA",
            CriadoEm = DateTime.UtcNow
        };

        _context.Locacoes.Add(locacao);

        await _context.SaveChangesAsync();

        return new LocacaoResponse
        {
            Id = locacao.Id,
            MinaId = locacao.MinaId,
            Codigo = locacao.Codigo,
            OrigemPoligonoId = locacao.OrigemPoligonoId,
            DestinoPoligonoId = locacao.DestinoPoligonoId,
            Inicio = locacao.Inicio,
            Fim = locacao.Fim,
            Status = locacao.Status,
            CriadoEm = locacao.CriadoEm
        };
    }
}

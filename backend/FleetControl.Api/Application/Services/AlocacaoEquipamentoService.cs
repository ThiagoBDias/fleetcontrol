
using FleetControl.Api.Application.DTOs.AlocacoesEquipamentos;
using FleetControl.Api.Application.Exceptions;
using FleetControl.Api.Application.Interfaces;
using FleetControl.Api.Domain.Entities;
using FleetControl.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FleetControl.Api.Application.Services;

public class AlocacaoEquipamentoService : IAlocacaoEquipamentoService
{
    private readonly FleetControlDbContext _context;

    public AlocacaoEquipamentoService(FleetControlDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<AlocacaoEquipamentoResponse>> ListarAsync()
    {
        return await _context.AlocacoesEquipamentos
            .AsNoTracking()
            .Select(a => new AlocacaoEquipamentoResponse
            {
                Id = a.Id,
                LocacaoId = a.LocacaoId,
                EquipamentoId = a.EquipamentoId,
                Funcao = a.Funcao,
                Inicio = a.Inicio,
                Fim = a.Fim,
                MotivoSaida = a.MotivoSaida,
                CriadoEm = a.CriadoEm
            })
            .ToListAsync();
    }

    public async Task<AlocacaoEquipamentoResponse?> BuscarPorIdAsync(long id)
    {
        return await _context.AlocacoesEquipamentos
            .AsNoTracking()
            .Where(a => a.Id == id)
            .Select(a => new AlocacaoEquipamentoResponse
            {
                Id = a.Id,
                LocacaoId = a.LocacaoId,
                EquipamentoId = a.EquipamentoId,
                Funcao = a.Funcao,
                Inicio = a.Inicio,
                Fim = a.Fim,
                MotivoSaida = a.MotivoSaida,
                CriadoEm = a.CriadoEm
            })
            .FirstOrDefaultAsync();
    }

    public async Task<AlocacaoEquipamentoResponse> CriarAsync(
        CriarAlocacaoEquipamentoRequest request)
    {
        var funcao = request.Funcao?.Trim();

        if (string.IsNullOrWhiteSpace(funcao))
            throw new BusinessRuleException(
                "A função do equipamento é obrigatória.");

        if (funcao.Length > 20)
            throw new BusinessRuleException(
                "A função deve ter no máximo 20 caracteres.");

        if (request.Inicio == default ||
            request.Inicio.Kind != DateTimeKind.Utc)
            throw new BusinessRuleException(
                "Informe uma data de início válida em UTC.");

        if (request.Fim.HasValue)
        {
            if (request.Fim.Value.Kind != DateTimeKind.Utc)
                throw new BusinessRuleException(
                    "A data de término deve estar em UTC.");

            if (request.Fim.Value <= request.Inicio)
                throw new BusinessRuleException(
                    "O término deve ser posterior ao início.");
        }

        var locacao = await _context.Locacoes
            .AsNoTracking()
            .FirstOrDefaultAsync(l => l.Id == request.LocacaoId);

        if (locacao is null)
            throw new BusinessRuleException(
                "Locação não encontrada.");

        if (locacao.Status != "ATIVA")
            throw new BusinessRuleException(
                "A locação não está ativa.");

        var equipamento = await _context.Equipamentos
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.Id == request.EquipamentoId);

        if (equipamento is null)
            throw new BusinessRuleException(
                "Equipamento não encontrado.");

        if (equipamento.MinaId != locacao.MinaId)
            throw new BusinessRuleException(
                "O equipamento pertence a outra mina.");

        if (equipamento.Bloqueado)
            throw new BusinessRuleException(
                "O equipamento está bloqueado.");

        if (equipamento.Status != "ATIVO")
            throw new BusinessRuleException(
                "O equipamento não está ativo.");

        if (request.Inicio < locacao.Inicio)
            throw new BusinessRuleException(
                "A alocação não pode começar antes da locação.");

        if (locacao.Fim.HasValue &&
            (!request.Fim.HasValue ||
             request.Fim.Value > locacao.Fim.Value))
            throw new BusinessRuleException(
                "A alocação deve terminar dentro do período da locação.");

        var existeConflito = await _context.AlocacoesEquipamentos
            .AnyAsync(a =>
                a.EquipamentoId == request.EquipamentoId &&
                (!request.Fim.HasValue ||
                 a.Inicio < request.Fim.Value) &&
                (!a.Fim.HasValue ||
                 a.Fim.Value > request.Inicio));

        if (existeConflito)
            throw new ConflictException(
                "O equipamento já possui alocação neste período.");

        var alocacao = new AlocacaoEquipamento
        {
            LocacaoId = request.LocacaoId,
            EquipamentoId = request.EquipamentoId,
            Funcao = funcao,
            Inicio = request.Inicio,
            Fim = request.Fim,
            MotivoSaida = null,
            CriadoEm = DateTime.UtcNow
        };

        _context.AlocacoesEquipamentos.Add(alocacao);

        await _context.SaveChangesAsync();

        return new AlocacaoEquipamentoResponse
        {
            Id = alocacao.Id,
            LocacaoId = alocacao.LocacaoId,
            EquipamentoId = alocacao.EquipamentoId,
            Funcao = alocacao.Funcao,
            Inicio = alocacao.Inicio,
            Fim = alocacao.Fim,
            MotivoSaida = alocacao.MotivoSaida,
            CriadoEm = alocacao.CriadoEm
        };
    }
}

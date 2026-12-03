
using FleetControl.Api.Application.DTOs.AlocacoesOperadores;
using FleetControl.Api.Application.Exceptions;
using FleetControl.Api.Application.Interfaces;
using FleetControl.Api.Domain.Entities;
using FleetControl.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FleetControl.Api.Application.Services;

public class AlocacaoOperadorService : IAlocacaoOperadorService
{
    private readonly FleetControlDbContext _context;

    public AlocacaoOperadorService(FleetControlDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<AlocacaoOperadorResponse>> ListarAsync()
    {
        return await _context.AlocacoesOperadores
            .AsNoTracking()
            .Select(a => new AlocacaoOperadorResponse
            {
                Id = a.Id,
                OperadorId = a.OperadorId,
                EquipamentoId = a.EquipamentoId,
                Inicio = a.Inicio,
                Fim = a.Fim,
                MotivoSaida = a.MotivoSaida,
                CriadoEm = a.CriadoEm
            })
            .ToListAsync();
    }

    public async Task<AlocacaoOperadorResponse?> BuscarPorIdAsync(long id)
    {
        return await _context.AlocacoesOperadores
            .AsNoTracking()
            .Where(a => a.Id == id)
            .Select(a => new AlocacaoOperadorResponse
            {
                Id = a.Id,
                OperadorId = a.OperadorId,
                EquipamentoId = a.EquipamentoId,
                Inicio = a.Inicio,
                Fim = a.Fim,
                MotivoSaida = a.MotivoSaida,
                CriadoEm = a.CriadoEm
            })
            .FirstOrDefaultAsync();
    }

    public async Task<AlocacaoOperadorResponse> CriarAsync(
        CriarAlocacaoOperadorRequest request)
    {
        // Validação das datas
        if (request.Inicio == default ||
            request.Inicio.Kind != DateTimeKind.Utc)
        {
            throw new BusinessRuleException(
                "Informe uma data de início válida em UTC.");
        }

        if (request.Fim.HasValue)
        {
            if (request.Fim.Value.Kind != DateTimeKind.Utc)
            {
                throw new BusinessRuleException(
                    "A data de término deve estar em UTC.");
            }

            if (request.Fim.Value <= request.Inicio)
            {
                throw new BusinessRuleException(
                    "O término deve ser posterior ao início.");
            }
        }

        // Verificar operador
        var operador = await _context.Operadores
            .AsNoTracking()
            .FirstOrDefaultAsync(o => o.Id == request.OperadorId);

        if (operador is null)
        {
            throw new BusinessRuleException(
                "Operador não encontrado.");
        }

        if (operador.Status != "ATIVO")
        {
            throw new BusinessRuleException(
                "O operador não está ativo.");
        }

        // Verificar equipamento
        var equipamento = await _context.Equipamentos
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.Id == request.EquipamentoId);

        if (equipamento is null)
        {
            throw new BusinessRuleException(
                "Equipamento não encontrado.");
        }

        if (equipamento.Status != "ATIVO")
        {
            throw new BusinessRuleException(
                "O equipamento não está ativo.");
        }

        if (equipamento.Bloqueado)
        {
            throw new BusinessRuleException(
                "O equipamento está bloqueado.");
        }

        // Verificar vínculo com a mina
        if (operador.MinaId != equipamento.MinaId)
        {
            throw new BusinessRuleException(
                "Operador e equipamento pertencem a minas diferentes.");
        }

        // Impedir operador em dois equipamentos simultaneamente
        var conflitoOperador = await _context.AlocacoesOperadores
            .AnyAsync(a =>
                a.OperadorId == request.OperadorId &&
                (!request.Fim.HasValue ||
                 a.Inicio < request.Fim.Value) &&
                (!a.Fim.HasValue ||
                 a.Fim.Value > request.Inicio));

        if (conflitoOperador)
        {
            throw new ConflictException(
                "O operador já possui uma alocação neste período.");
        }

        // Impedir dois operadores simultâneos no mesmo equipamento
        var conflitoEquipamento = await _context.AlocacoesOperadores
            .AnyAsync(a =>
                a.EquipamentoId == request.EquipamentoId &&
                (!request.Fim.HasValue ||
                 a.Inicio < request.Fim.Value) &&
                (!a.Fim.HasValue ||
                 a.Fim.Value > request.Inicio));

        if (conflitoEquipamento)
        {
            throw new ConflictException(
                "O equipamento já possui um operador neste período.");
        }

        // Criar alocação
        var alocacao = new AlocacaoOperador
        {
            OperadorId = request.OperadorId,
            EquipamentoId = request.EquipamentoId,
            Inicio = request.Inicio,
            Fim = request.Fim,
            MotivoSaida = null,
            CriadoEm = DateTime.UtcNow
        };

        _context.AlocacoesOperadores.Add(alocacao);

        await _context.SaveChangesAsync();

        return new AlocacaoOperadorResponse
        {
            Id = alocacao.Id,
            OperadorId = alocacao.OperadorId,
            EquipamentoId = alocacao.EquipamentoId,
            Inicio = alocacao.Inicio,
            Fim = alocacao.Fim,
            MotivoSaida = alocacao.MotivoSaida,
            CriadoEm = alocacao.CriadoEm
        };
    }
}

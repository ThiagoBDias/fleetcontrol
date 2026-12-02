
using FleetControl.Api.Application.DTOs.Litologias;
using FleetControl.Api.Application.Exceptions;
using FleetControl.Api.Application.Interfaces;
using FleetControl.Api.Domain.Entities;
using FleetControl.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FleetControl.Api.Application.Services;

public class LitologiaService : ILitologiaService
{
    private readonly FleetControlDbContext _context;

    public LitologiaService(FleetControlDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<LitologiaResponse>> ListarAsync()
    {
        return await _context.Litologias
            .AsNoTracking()
            .Select(l => new LitologiaResponse
            {
                Id = l.Id,
                MinaId = l.MinaId,
                MaterialId = l.MaterialId,
                Nome = l.Nome,
                Tipo = l.Tipo,
                Ativo = l.Ativo,
                CriadoEm = l.CriadoEm
            })
            .ToListAsync();
    }

    public async Task<LitologiaResponse?> BuscarPorIdAsync(long id)
    {
        return await _context.Litologias
            .AsNoTracking()
            .Where(l => l.Id == id)
            .Select(l => new LitologiaResponse
            {
                Id = l.Id,
                MinaId = l.MinaId,
                MaterialId = l.MaterialId,
                Nome = l.Nome,
                Tipo = l.Tipo,
                Ativo = l.Ativo,
                CriadoEm = l.CriadoEm
            })
            .FirstOrDefaultAsync();
    }

    public async Task<LitologiaResponse> CriarAsync(
        CriarLitologiaRequest request)
    {
        var nome = request.Nome?.Trim();
        var tipo = request.Tipo?.Trim();

        if (string.IsNullOrWhiteSpace(nome))
            throw new BusinessRuleException(
                "O nome da litologia é obrigatório.");

        var minaExiste = await _context.Minas
            .AnyAsync(m => m.Id == request.MinaId);

        if (!minaExiste)
            throw new BusinessRuleException(
                "Mina não encontrada.");

        var materialValido = await _context.Materiais
            .AnyAsync(m =>
                m.Id == request.MaterialId &&
                m.MinaId == request.MinaId);

        if (!materialValido)
            throw new BusinessRuleException(
                "Material não encontrado nesta mina.");

        var litologiaExiste = await _context.Litologias
            .AnyAsync(l =>
                l.MinaId == request.MinaId &&
                l.Nome == nome);

        if (litologiaExiste)
            throw new ConflictException(
                "Já existe uma litologia com esse nome nesta mina.");

        var litologia = new Litologia
        {
            MinaId = request.MinaId,
            MaterialId = request.MaterialId,
            Nome = nome!,
            Tipo = string.IsNullOrWhiteSpace(tipo) ? null : tipo,
            Ativo = true,
            CriadoEm = DateTime.UtcNow
        };

        _context.Litologias.Add(litologia);

        await _context.SaveChangesAsync();

        return new LitologiaResponse
        {
            Id = litologia.Id,
            MinaId = litologia.MinaId,
            MaterialId = litologia.MaterialId,
            Nome = litologia.Nome,
            Tipo = litologia.Tipo,
            Ativo = litologia.Ativo,
            CriadoEm = litologia.CriadoEm
        };
    }
}


using FleetControl.Api.Application.DTOs.Materiais;
using FleetControl.Api.Application.Exceptions;
using FleetControl.Api.Application.Interfaces;
using FleetControl.Api.Domain.Entities;
using FleetControl.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FleetControl.Api.Application.Services;

public class MaterialService : IMaterialService
{
    private readonly FleetControlDbContext _context;

    public MaterialService(FleetControlDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<MaterialResponse>> ListarAsync()
    {
        return await _context.Materiais
            .AsNoTracking()
            .Select(m => new MaterialResponse
            {
                Id = m.Id,
                MinaId = m.MinaId,
                Nome = m.Nome,
                Ativo = m.Ativo,
                CriadoEm = m.CriadoEm
            })
            .ToListAsync();
    }

    public async Task<MaterialResponse?> BuscarPorIdAsync(long id)
    {
        return await _context.Materiais
            .AsNoTracking()
            .Where(m => m.Id == id)
            .Select(m => new MaterialResponse
            {
                Id = m.Id,
                MinaId = m.MinaId,
                Nome = m.Nome,
                Ativo = m.Ativo,
                CriadoEm = m.CriadoEm
            })
            .FirstOrDefaultAsync();
    }

    public async Task<MaterialResponse> CriarAsync(
        CriarMaterialRequest request)
    {
        var nome = request.Nome?.Trim();

        if (string.IsNullOrWhiteSpace(nome))
        {
            throw new BusinessRuleException(
                "O nome do material é obrigatório.");
        }

        var minaExiste = await _context.Minas
            .AnyAsync(m => m.Id == request.MinaId);

        if (!minaExiste)
        {
            throw new BusinessRuleException(
                "Mina não encontrada.");
        }

        var materialExiste = await _context.Materiais
            .AnyAsync(m =>
                m.MinaId == request.MinaId &&
                m.Nome == nome);

        if (materialExiste)
        {
            throw new ConflictException(
                "Já existe um material com esse nome nesta mina.");
        }

        var material = new Material
        {
            MinaId = request.MinaId,
            Nome = nome,
            Ativo = true,
            CriadoEm = DateTime.UtcNow
        };

        _context.Materiais.Add(material);

        await _context.SaveChangesAsync();

        return new MaterialResponse
        {
            Id = material.Id,
            MinaId = material.MinaId,
            Nome = material.Nome,
            Ativo = material.Ativo,
            CriadoEm = material.CriadoEm
        };
    }
}

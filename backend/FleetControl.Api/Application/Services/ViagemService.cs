using FleetControl.Api.Application.DTOs.Viagens;
using FleetControl.Api.Application.Exceptions;
using FleetControl.Api.Application.Interfaces;
using FleetControl.Api.Domain.Entities;
using FleetControl.Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FleetControl.Api.Application.Services;

public class ViagemService : IViagemService

{private readonly FleetControlDbContext _context;
private readonly IHttpContextAccessor _httpContextAccessor;

public ViagemService(
    FleetControlDbContext context,
    IHttpContextAccessor httpContextAccessor)
{
    _context = context;
    _httpContextAccessor = httpContextAccessor;
}

    public async Task<IEnumerable<ViagemResponse>> ListarAsync()
    {
        return await _context.Viagens
            .AsNoTracking()
            .Select(v => new ViagemResponse
            {
                Id = v.Id,
                Codigo = v.Codigo,
                LocacaoId = v.LocacaoId,
                AlocacaoEquipamentoId = v.AlocacaoEquipamentoId,
                OrigemPoligonoId = v.OrigemPoligonoId,
                DestinoPoligonoId = v.DestinoPoligonoId,
                LitologiaId = v.LitologiaId,
                EquipamentoCargaId = v.EquipamentoCargaId,
                Massa = v.Massa,
                Inicio = v.Inicio,
                Fim = v.Fim,
                Status = v.Status,
                CriadoEm = v.CriadoEm
            })
            .ToListAsync();
    }

    public async Task<ViagemResponse?> BuscarPorIdAsync(long id)
    {
        return await _context.Viagens
            .AsNoTracking()
            .Where(v => v.Id == id)
            .Select(v => new ViagemResponse
            {
                Id = v.Id,
                Codigo = v.Codigo,
                LocacaoId = v.LocacaoId,
                AlocacaoEquipamentoId = v.AlocacaoEquipamentoId,
                OrigemPoligonoId = v.OrigemPoligonoId,
                DestinoPoligonoId = v.DestinoPoligonoId,
                LitologiaId = v.LitologiaId,
                EquipamentoCargaId = v.EquipamentoCargaId,
                Massa = v.Massa,
                Inicio = v.Inicio,
                Fim = v.Fim,
                Status = v.Status,
                CriadoEm = v.CriadoEm
            })
            .FirstOrDefaultAsync();
    }

    public async Task<ViagemResponse> CriarAsync(CriarViagemRequest request)
    {
        if (request.Inicio == default ||
            request.Inicio.Kind != DateTimeKind.Utc)
        {
            throw new BusinessRuleException(
                "Informe uma data de início válida em UTC.");
        }

        if (request.Massa.HasValue)
        {
            if (request.Massa.Value < 0 ||
                request.Massa.Value > 999999999m)
            {
                throw new BusinessRuleException(
                    "Massa fora do intervalo permitido.");
            }

            if (decimal.Round(request.Massa.Value, 2) != request.Massa.Value)
            {
                throw new BusinessRuleException(
                    "A massa deve ter no máximo duas casas decimais.");
            }
        }

        var locacao = await _context.Locacoes
            .AsNoTracking()
            .FirstOrDefaultAsync(l => l.Id == request.LocacaoId);

        if (locacao is null)
            throw new BusinessRuleException("Locação não encontrada.");

        if (locacao.Status != "ATIVA")
            throw new BusinessRuleException("A locação não está ativa.");

        if (request.Inicio < locacao.Inicio ||
            (locacao.Fim.HasValue && request.Inicio >= locacao.Fim.Value))
        {
            throw new BusinessRuleException(
                "O início da viagem está fora do período da locação.");
        }

        if (request.OrigemPoligonoId != locacao.OrigemPoligonoId ||
            request.DestinoPoligonoId != locacao.DestinoPoligonoId)
        {
            throw new BusinessRuleException(
                "Origem e destino devem corresponder à locação.");
        }

        var alocacao = await _context.AlocacoesEquipamentos
            .AsNoTracking()
            .FirstOrDefaultAsync(a =>
                a.Id == request.AlocacaoEquipamentoId &&
                a.LocacaoId == request.LocacaoId);

        if (alocacao is null)
            throw new BusinessRuleException(
                "Alocação de equipamento não encontrada nesta locação.");

        if (request.Inicio < alocacao.Inicio ||
            (alocacao.Fim.HasValue && request.Inicio >= alocacao.Fim.Value))
        {
            throw new BusinessRuleException(
                "O equipamento não está alocado no início da viagem.");
        }

        if (request.LitologiaId.HasValue)
        {
            var litologiaValida = await _context.Litologias
                .AnyAsync(l =>
                    l.Id == request.LitologiaId.Value &&
                    l.MinaId == locacao.MinaId &&
                    l.Ativo);

            if (!litologiaValida)
                throw new BusinessRuleException(
                    "Litologia inválida ou inativa para esta mina.");
        }

        if (request.EquipamentoCargaId.HasValue)
        {
            var cargaValida = await _context.Equipamentos
                .AnyAsync(e =>
                    e.Id == request.EquipamentoCargaId.Value &&
                    e.MinaId == locacao.MinaId &&
                    e.Status == "ATIVO" &&
                    !e.Bloqueado);

            if (!cargaValida)
                throw new BusinessRuleException(
                    "Equipamento de carga indisponível nesta mina.");
        }

        var viagem = new Viagem
        {
            Codigo = Guid.NewGuid(),
            LocacaoId = request.LocacaoId,
            AlocacaoEquipamentoId = request.AlocacaoEquipamentoId,
            OrigemPoligonoId = request.OrigemPoligonoId,
            DestinoPoligonoId = request.DestinoPoligonoId,
            LitologiaId = request.LitologiaId,
            EquipamentoCargaId = request.EquipamentoCargaId,
            Massa = request.Massa,
            Inicio = request.Inicio,
            Fim = null,
            Status = "EM_ANDAMENTO",
            CriadoEm = DateTime.UtcNow
            
        };

        _context.Viagens.Add(viagem);
        await _context.SaveChangesAsync();
        

        return new ViagemResponse
        {
            Id = viagem.Id,
            Codigo = viagem.Codigo,
            LocacaoId = viagem.LocacaoId,
            AlocacaoEquipamentoId = viagem.AlocacaoEquipamentoId,
            OrigemPoligonoId = viagem.OrigemPoligonoId,
            DestinoPoligonoId = viagem.DestinoPoligonoId,
            LitologiaId = viagem.LitologiaId,
            EquipamentoCargaId = viagem.EquipamentoCargaId,
            Massa = viagem.Massa,
            Inicio = viagem.Inicio,
            Fim = viagem.Fim,
            Status = viagem.Status,
            CriadoEm = viagem.CriadoEm
        };
    }

    public async Task<ViagemResponse> FinalizarAsync(long id, DateTime fim)
    {
        if (fim == default || fim.Kind != DateTimeKind.Utc)
            throw new BusinessRuleException(
                "Informe uma data de finalização válida em UTC.");

        var viagem = await _context.Viagens
            .Include(v => v.Locacao)
            .Include(v => v.AlocacaoEquipamento)
            .FirstOrDefaultAsync(v => v.Id == id);

        if (viagem is null)
            throw new BusinessRuleException("Viagem não encontrada.");

        if (viagem.Status != "EM_ANDAMENTO")
            throw new BusinessRuleException(
                "Somente viagens em andamento podem ser finalizadas.");

        if (fim <= viagem.Inicio)
            throw new BusinessRuleException(
                "O término deve ser posterior ao início da viagem.");

        var ultimoEvento = await _context.EventosViagem
            .AsNoTracking()
            .Where(e => e.ViagemId == id)
            .OrderByDescending(e => e.DataHora)
            .ThenByDescending(e => e.Id)
            .FirstOrDefaultAsync();

        if (ultimoEvento is null || ultimoEvento.TipoEvento != "BASCULANDO")
            throw new BusinessRuleException(
                "A viagem só pode ser finalizada após BASCULANDO.");

        if (fim < ultimoEvento.DataHora)
            throw new BusinessRuleException(
                "O término não pode ser anterior ao último evento.");

        if (viagem.Locacao.Fim.HasValue &&
            fim > viagem.Locacao.Fim.Value)
        {
            throw new BusinessRuleException(
                "O término ultrapassa o período da locação.");
        }

        if (viagem.AlocacaoEquipamento.Fim.HasValue &&
            fim > viagem.AlocacaoEquipamento.Fim.Value)
        {
            throw new BusinessRuleException(
                "O término ultrapassa a alocação do equipamento.");
        }

        viagem.Fim = fim;
        viagem.Status = "FINALIZADA";

        await _context.SaveChangesAsync();

        return new ViagemResponse
        {
            Id = viagem.Id,
            Codigo = viagem.Codigo,
            LocacaoId = viagem.LocacaoId,
            AlocacaoEquipamentoId = viagem.AlocacaoEquipamentoId,
            OrigemPoligonoId = viagem.OrigemPoligonoId,
            DestinoPoligonoId = viagem.DestinoPoligonoId,
            LitologiaId = viagem.LitologiaId,
            EquipamentoCargaId = viagem.EquipamentoCargaId,
            Massa = viagem.Massa,
            Inicio = viagem.Inicio,
            Fim = viagem.Fim,
            Status = viagem.Status,
            CriadoEm = viagem.CriadoEm
        };
    }


public async Task<ViagemResponse> EditarAsync(
    long id,
    EditarViagemRequest request)
{
    var viagem = await _context.Viagens
        .Include(v => v.Locacao)
        .FirstOrDefaultAsync(v => v.Id == id);

    if (viagem is null)
        throw new BusinessRuleException(
            "Viagem não encontrada.");

    if (viagem.Status != "EM_ANDAMENTO")
        throw new BusinessRuleException(
            "Somente viagens em andamento podem ser editadas.");

    var agora = DateTime.UtcNow;

    if (viagem.CriadoEm > agora ||
        agora - viagem.CriadoEm >= TimeSpan.FromHours(24))
        throw new BusinessRuleException(
            "O prazo de 24 horas para edição foi encerrado.");

    if (request.Massa.HasValue)
    {
        if (request.Massa.Value < 0 ||
            request.Massa.Value > 999999999m ||
            decimal.Round(request.Massa.Value, 2) != request.Massa.Value)
            throw new BusinessRuleException(
                "Massa inválida. Utilize até duas casas decimais.");
    }

    if (request.LitologiaId.HasValue)
    {
        var litologiaValida = await _context.Litologias
            .AnyAsync(l =>
                l.Id == request.LitologiaId.Value &&
                l.MinaId == viagem.Locacao.MinaId &&
                l.Ativo);

        if (!litologiaValida)
            throw new BusinessRuleException(
                "Litologia inválida ou inativa para esta mina.");
    }


var massaAnterior = viagem.Massa;
var litologiaAnterior = viagem.LitologiaId;

var houveAlteracao =
    massaAnterior != request.Massa ||
    litologiaAnterior != request.LitologiaId;

if (houveAlteracao)
{
    var usuario = _httpContextAccessor.HttpContext?
        .User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (string.IsNullOrWhiteSpace(usuario))
        throw new BusinessRuleException(
            "Não foi possível identificar o usuário autenticado.");

    var auditoria = new AuditoriaViagem
    {
        ViagemId = viagem.Id,
        Acao = "EDICAO",
        Usuario = usuario,

        DadosAnteriores = System.Text.Json.JsonSerializer.Serialize(
            new
            {
                Massa = massaAnterior,
                LitologiaId = litologiaAnterior
            }),

        DadosNovos = System.Text.Json.JsonSerializer.Serialize(
            new
            {
                Massa = request.Massa,
                LitologiaId = request.LitologiaId
            }),

        CriadoEm = DateTime.UtcNow
    };

    viagem.Massa = request.Massa;
    viagem.LitologiaId = request.LitologiaId;

    _context.AuditoriasViagem.Add(auditoria);

    await _context.SaveChangesAsync();
}
return (await BuscarPorIdAsync(id))!;
}

public async Task<ViagemResponse> CancelarAsync(
    long id,
    CancelarViagemRequest request)
{
    if (request is null ||
        string.IsNullOrWhiteSpace(request.Justificativa))
    {
        throw new BusinessRuleException(
            "A justificativa do cancelamento é obrigatória.");
    }

    var justificativa = request.Justificativa.Trim();

    if (justificativa.Length < 10 ||
        justificativa.Length > 1000)
    {
        throw new BusinessRuleException(
            "A justificativa deve ter entre 10 e 1000 caracteres.");
    }

    var usuarioAtual = _httpContextAccessor.HttpContext?.User;

    if (usuarioAtual?.IsInRole("Admin") != true)
    {
        throw new BusinessRuleException(
            "Somente administradores podem cancelar viagens.");
    }

    var usuario = usuarioAtual.FindFirstValue(
        ClaimTypes.NameIdentifier);

    if (string.IsNullOrWhiteSpace(usuario))
    {
        throw new BusinessRuleException(
            "Não foi possível identificar o administrador.");
    }

    var viagem = await _context.Viagens
        .FirstOrDefaultAsync(v => v.Id == id);

    if (viagem is null)
    {
        throw new BusinessRuleException(
            "Viagem não encontrada.");
    }

    if (viagem.Status != "EM_ANDAMENTO")
    {
        throw new BusinessRuleException(
            "Somente viagens em andamento podem ser canceladas.");
    }

    var statusAnterior = viagem.Status;

    viagem.Status = "CANCELADA";

    var auditoria = new AuditoriaViagem
    {
        ViagemId = viagem.Id,
        Acao = "CANCELAMENTO",
        Usuario = usuario,
        Justificativa = justificativa,

        DadosAnteriores =
            System.Text.Json.JsonSerializer.Serialize(
                new { Status = statusAnterior }),

        DadosNovos =
            System.Text.Json.JsonSerializer.Serialize(
                new { Status = viagem.Status }),

        CriadoEm = DateTime.UtcNow
    };

    _context.AuditoriasViagem.Add(auditoria);

    await _context.SaveChangesAsync();

    return (await BuscarPorIdAsync(id))!;
}


}

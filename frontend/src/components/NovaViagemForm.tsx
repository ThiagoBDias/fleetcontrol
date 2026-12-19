import { useEffect, useState, type FormEvent } from 'react'
import type { LocacaoApi } from '../services/locacoes'
import type { EquipamentoApi } from '../services/equipamentos'
import { criarViagem, type CriarViagemRequest } from '../services/viagens'
import './NovaViagemForm.css'

type Props = {
  token: string
  locacoes: LocacaoApi[]
  equipamentos: EquipamentoApi[]
  onFechar: () => void
  onCriada: () => Promise<void>
  onSessaoExpirada: () => void
}

function numeroId(valor: string): number | null {
  if (!/^\d+$/.test(valor)) return null
  const numero = Number(valor)
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null
}

function opcionalId(valor: string): number | null {
  return valor.trim() ? numeroId(valor.trim()) : null
}

export default function NovaViagemForm({
  token, locacoes, equipamentos, onFechar, onCriada, onSessaoExpirada,
}: Props) {
  const [locacaoId, setLocacaoId] = useState('')
  const [alocacaoId, setAlocacaoId] = useState('')
  const [litologiaId, setLitologiaId] = useState('')
  const [equipamentoCargaId, setEquipamentoCargaId] = useState('')
  const [massa, setMassa] = useState('')
  const [inicio, setInicio] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const locacao = locacoes.find(item => item.id === Number(locacaoId))
  const locacoesAtivas = locacoes.filter(item => item.status === 'ATIVA')
  const equipamentosCarga = equipamentos.filter(item => item.status === 'ATIVO' && !item.bloqueado)

  useEffect(() => {
    function aoPressionarTecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape' && !salvando) onFechar()
    }
    window.addEventListener('keydown', aoPressionarTecla)
    return () => window.removeEventListener('keydown', aoPressionarTecla)
  }, [onFechar, salvando])

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (salvando) return
    setErro('')

    const alocacaoEquipamentoId = numeroId(alocacaoId.trim())
    const idLitologia = opcionalId(litologiaId)
    const idCarga = opcionalId(equipamentoCargaId)
    const numeroMassa = massa.trim() ? Number(massa.trim().replace(',', '.')) : null
    const dataInicio = new Date(inicio)

    if (!locacao || locacao.status !== 'ATIVA' || !alocacaoEquipamentoId) {
      setErro('Selecione uma locação ativa e informe um ID de alocação válido.')
      return
    }
    if ((litologiaId.trim() && !idLitologia) || (equipamentoCargaId && !idCarga)) {
      setErro('Litologia e equipamento de carga devem ter IDs válidos.')
      return
    }
    if (numeroMassa !== null && (!Number.isFinite(numeroMassa) || numeroMassa < 0 || numeroMassa > 999999999)) {
      setErro('Informe uma massa entre 0 e 999999999 toneladas.')
      return
    }
    if (!inicio || Number.isNaN(dataInicio.getTime())) {
      setErro('Informe uma data e hora de início válidas.')
      return
    }
    if (locacao.origemPoligonoId <= 0 || locacao.destinoPoligonoId <= 0) {
      setErro('A locação selecionada não possui origem e destino válidos.')
      return
    }

    const payload: CriarViagemRequest = {
      locacaoId: locacao.id,
      alocacaoEquipamentoId,
      origemPoligonoId: locacao.origemPoligonoId,
      destinoPoligonoId: locacao.destinoPoligonoId,
      litologiaId: idLitologia,
      equipamentoCargaId: idCarga,
      massa: numeroMassa,
      inicio: dataInicio.toISOString(),
    }

    setSalvando(true)
    try {
      await criarViagem(token, payload)
      await onCriada()
    } catch (falha) {
      if (falha instanceof Error && falha.message.includes('Sessão expirada')) {
        onSessaoExpirada()
        return
      }
      setErro(falha instanceof Error ? falha.message : 'Falha ao criar viagem.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="fc-modal-overlay" role="presentation" onMouseDown={evento => {
      if (evento.target === evento.currentTarget && !salvando) onFechar()
    }}>
      <section className="fc-modal" role="dialog" aria-modal="true" aria-labelledby="fc-nova-viagem-titulo">
        <div className="fc-modal-cabecalho">
          <div>
            <h3 id="fc-nova-viagem-titulo">Nova viagem</h3>
            <p>Cadastro operacional — dados reais da API</p>
          </div>
          <button type="button" className="fc-modal-fechar" onClick={onFechar} disabled={salvando} aria-label="Fechar formulário">×</button>
        </div>
        <form onSubmit={salvar}>
          <div className="fc-form-grid">
            <label>Locação ativa *
              <select value={locacaoId} onChange={evento => setLocacaoId(evento.target.value)} required>
                <option value="">Selecione uma locação</option>
                {locacoesAtivas.map(item => <option key={item.id} value={item.id}>{item.codigo} (ID {item.id})</option>)}
              </select>
            </label>
            <label>ID da alocação de equipamento *
              <input inputMode="numeric" type="number" min="1" step="1" required value={alocacaoId}
                onChange={evento => setAlocacaoId(evento.target.value)} placeholder="Ex.: 1" />
            </label>
            <label>Origem (polígono)
              <input value={locacao ? `ID ${locacao.origemPoligonoId}` : 'Selecione a locação'} disabled />
            </label>
            <label>Destino (polígono)
              <input value={locacao ? `ID ${locacao.destinoPoligonoId}` : 'Selecione a locação'} disabled />
            </label>
            <label>Início da viagem *
              <input type="datetime-local" value={inicio} required onChange={evento => setInicio(evento.target.value)} />
            </label>
            <label>Massa (t) — opcional
              <input inputMode="decimal" placeholder="Ex.: 28,50" value={massa} onChange={evento => setMassa(evento.target.value)} />
            </label>
            <label>Litologia ID — opcional
              <input inputMode="numeric" type="number" min="1" step="1" value={litologiaId}
                onChange={evento => setLitologiaId(evento.target.value)} placeholder="Deixe em branco se não aplicável" />
            </label>
            <label>Equipamento de carga — opcional
              <select value={equipamentoCargaId} onChange={evento => setEquipamentoCargaId(evento.target.value)}>
                <option value="">Não informado</option>
                {equipamentosCarga.map(item => <option key={item.id} value={item.id}>{item.codigo} — {item.nome}</option>)}
              </select>
            </label>
          </div>
          <p className="fc-form-nota">A alocação deve existir e estar válida para a locação e o horário escolhidos. A API verifica as regras operacionais antes de cadastrar.</p>
          {erro && <p className="fc-form-erro" role="alert">{erro}</p>}
          <div className="fc-form-acoes">
            <button type="button" className="fc-form-cancelar" onClick={onFechar} disabled={salvando}>Cancelar</button>
            <button type="submit" className="fc-nova-viagem-botao" disabled={salvando || locacoesAtivas.length === 0}>
              {salvando ? 'Salvando...' : 'Salvar viagem'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

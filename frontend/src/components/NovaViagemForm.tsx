import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { LocacaoApi } from '../services/locacoes'
import type { EquipamentoApi } from '../services/equipamentos'
import { criarViagem, type CriarViagemRequest } from '../services/viagens'
import { buscarLitologias, type LitologiaApi } from '../services/litologias'
import {
  buscarAlocacoesEquipamentos,
  filtrarAlocacoesValidas,
  type AlocacaoEquipamentoApi,
} from '../services/alocacoesEquipamentos'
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
  token,
  locacoes,
  equipamentos,
  onFechar,
  onCriada,
  onSessaoExpirada,
}: Props) {
  const [locacaoId, setLocacaoId] = useState('')
  const [alocacaoId, setAlocacaoId] = useState('')
  const [litologiaId, setLitologiaId] = useState('')
  const [equipamentoCargaId, setEquipamentoCargaId] = useState('')
  const [massa, setMassa] = useState('')
  const [inicio, setInicio] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [alocacoes, setAlocacoes] = useState<AlocacaoEquipamentoApi[]>([])
  const [carregandoAlocacoes, setCarregandoAlocacoes] = useState(true)
  const [erroAlocacoes, setErroAlocacoes] = useState('')
  const [litologias, setLitologias] = useState<LitologiaApi[]>([])
  const [carregandoLitologias, setCarregandoLitologias] = useState(true)
  const [erroLitologias, setErroLitologias] = useState('')

  const locacoesAtivas = useMemo(
    () => locacoes.filter(item => item.status === 'ATIVA'),
    [locacoes],
  )
  const locacao = locacoesAtivas.find(item => item.id === Number(locacaoId))
  const equipamentosCarga = equipamentos.filter(item => item.status === 'ATIVO' && !item.bloqueado)
  const litologiasDisponiveis = litologias.filter(item => item.ativo && item.minaId === locacao?.minaId)

  const alocacoesValidas = useMemo(() => {
    const idLocacao = numeroId(locacaoId)
    if (!idLocacao || !inicio) return []
    const data = new Date(inicio)
    if (Number.isNaN(data.getTime())) return []
    return filtrarAlocacoesValidas(alocacoes, idLocacao, data.toISOString())
  }, [alocacoes, locacaoId, inicio])

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        const dados = await buscarAlocacoesEquipamentos(token)
        if (ativo) {
          setAlocacoes(dados)
          setErroAlocacoes('')
        }
      } catch (falha) {
        if (!ativo) return
        const mensagem = falha instanceof Error ? falha.message : 'Falha ao consultar alocações.'
        if (mensagem.includes('HTTP 401') || mensagem.includes('Sessão expirada')) {
          onSessaoExpirada()
          return
        }
        setErroAlocacoes(mensagem)
      } finally {
        if (ativo) setCarregandoAlocacoes(false)
      }
    }
    void carregar()
    return () => { ativo = false }
  }, [token, onSessaoExpirada])

  useEffect(() => {
    let ativo = true
    async function carregarLitologias() {
      try {
        const dados = await buscarLitologias(token)
        if (ativo) {
          setLitologias(dados)
          setErroLitologias('')
        }
      } catch (falha) {
        if (!ativo) return
        const mensagem = falha instanceof Error ? falha.message : 'Falha ao consultar litologias.'
        if (mensagem.includes('HTTP 401') || mensagem.includes('Sessão expirada')) {
          onSessaoExpirada()
          return
        }
        setErroLitologias(mensagem)
      } finally {
        if (ativo) setCarregandoLitologias(false)
      }
    }
    void carregarLitologias()
    return () => { ativo = false }
  }, [token, onSessaoExpirada])

  useEffect(() => {
    function aoPressionarTecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape' && !salvando) onFechar()
    }
    window.addEventListener('keydown', aoPressionarTecla)
    return () => window.removeEventListener('keydown', aoPressionarTecla)
  }, [onFechar, salvando])

  function alterarLocacao(valor: string) {
    setLocacaoId(valor)
    setAlocacaoId('')
    setLitologiaId('')
    setErro('')
  }

  function alterarInicio(valor: string) {
    setInicio(valor)
    setAlocacaoId('')
    setErro('')
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (salvando) return
    setErro('')

    const alocacaoEquipamentoId = numeroId(alocacaoId.trim())
    const idLitologia = opcionalId(litologiaId)
    const idCarga = opcionalId(equipamentoCargaId)
    const numeroMassa = massa.trim() ? Number(massa.trim().replace(',', '.')) : null
    const dataInicio = new Date(inicio)

    if (!locacao || !alocacaoEquipamentoId) {
      setErro('Selecione uma locação ativa e uma alocação de equipamento válida.')
      return
    }
    if (!alocacoesValidas.some(item => item.id === alocacaoEquipamentoId)) {
      setErro('A alocação escolhida não é válida para esta locação e horário.')
      return
    }
    if (idLitologia !== null && !litologiasDisponiveis.some(item => item.id === idLitologia)) {
      setErro('A litologia selecionada não está ativa ou não pertence à mina desta locação.')
      return
    }
    if (litologiaId.trim() && (carregandoLitologias || erroLitologias)) {
      setErro('Não foi possível validar a litologia. Tente novamente.')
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
      if (falha instanceof Error && (falha.message.includes('Sessão expirada') || falha.message.includes('HTTP 401'))) {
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
              <select value={locacaoId} onChange={evento => alterarLocacao(evento.target.value)} required>
                <option value="">Selecione uma locação</option>
                {locacoesAtivas.map(item => <option key={item.id} value={item.id}>{item.codigo} (ID {item.id})</option>)}
              </select>
            </label>
            <label>Equipamento alocado *
              <select value={alocacaoId} onChange={evento => setAlocacaoId(evento.target.value)} required
                disabled={!locacao || !inicio || carregandoAlocacoes || Boolean(erroAlocacoes)}>
                <option value="">{carregandoAlocacoes ? 'Carregando alocações...' : !locacao || !inicio ? 'Selecione locação e início primeiro' : 'Selecione uma alocação'}</option>
                {alocacoesValidas.map(item => {
                  const equipamento = equipamentos.find(e => e.id === item.equipamentoId)
                  const nome = equipamento ? `${equipamento.codigo} — ${equipamento.nome}` : `Equipamento ID ${item.equipamentoId}`
                  return <option key={item.id} value={item.id}>{nome} | {item.funcao} | Alocação #{item.id}</option>
                })}
              </select>
            </label>
            <label>Origem (polígono)
              <input value={locacao ? `ID ${locacao.origemPoligonoId}` : 'Selecione a locação'} disabled />
            </label>
            <label>Destino (polígono)
              <input value={locacao ? `ID ${locacao.destinoPoligonoId}` : 'Selecione a locação'} disabled />
            </label>
            <label>Início da viagem *
              <input type="datetime-local" value={inicio} required onChange={evento => alterarInicio(evento.target.value)} />
            </label>
            <label>Massa (t) — opcional
              <input inputMode="decimal" placeholder="Ex.: 28,50" value={massa} onChange={evento => setMassa(evento.target.value)} />
            </label>
            <label>Litologia — opcional
              <select value={litologiaId} onChange={evento => setLitologiaId(evento.target.value)}
                disabled={!locacao || carregandoLitologias || Boolean(erroLitologias)}>
                <option value="">{carregandoLitologias ? 'Carregando litologias...' : 'Não informada'}</option>
                {litologiasDisponiveis.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.nome}{item.tipo ? ` — ${item.tipo}` : ''}
                  </option>
                ))}
              </select>
            </label>
            <label>Equipamento de carga — opcional
              <select value={equipamentoCargaId} onChange={evento => setEquipamentoCargaId(evento.target.value)}>
                <option value="">Não informado</option>
                {equipamentosCarga.map(item => <option key={item.id} value={item.id}>{item.codigo} — {item.nome}</option>)}
              </select>
            </label>
          </div>
          {erroAlocacoes && <p className="fc-form-erro" role="alert">Não foi possível carregar alocações: {erroAlocacoes}</p>}
          {erroLitologias && <p className="fc-form-erro" role="alert">Não foi possível carregar litologias: {erroLitologias}. O cadastro pode continuar sem informar litologia.</p>}
          {!carregandoAlocacoes && !erroAlocacoes && locacao && inicio && alocacoesValidas.length === 0 &&
            <p className="fc-form-nota">Nenhuma alocação cadastrada atende à locação e ao horário escolhidos. Confira as alocações existentes antes de criar a viagem.</p>}
          <p className="fc-form-nota">A alocação deve estar vinculada à locação e ser válida no início da viagem. O backend confirma as regras antes de cadastrar.</p>
          {erro && <p className="fc-form-erro" role="alert">{erro}</p>}
          <div className="fc-form-acoes">
            <button type="button" className="fc-form-cancelar" onClick={onFechar} disabled={salvando}>Cancelar</button>
            <button type="submit" className="fc-nova-viagem-botao"
              disabled={salvando || locacoesAtivas.length === 0 || carregandoAlocacoes || Boolean(erroAlocacoes) || !alocacaoId}>
              {salvando ? 'Salvando...' : 'Salvar viagem'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

import { useEffect, useState } from 'react'
import type { LocacaoApi } from '../services/locacoes'
import type { EquipamentoApi } from '../services/equipamentos'
import type { ViagemApi } from '../services/viagens'
import './DetalhesViagem.css'

type Props = {
  id: number
  token: string
  locacoes: LocacaoApi[]
  equipamentos: EquipamentoApi[]
  onFechar: () => void
  onSessaoExpirada: () => void
}

const formatoData = (valor: string | null | undefined) => {
  if (!valor) return 'Não informado'
  const data = new Date(valor)
  return Number.isNaN(data.getTime())
    ? 'Data inválida'
    : data.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' })
}

function duracao(inicio: string, fim: string | null): string {
  if (!fim) return 'Em andamento'
  const minutos = Math.floor((new Date(fim).getTime() - new Date(inicio).getTime()) / 60000)
  if (!Number.isFinite(minutos) || minutos < 0) return 'Indisponível'
  const horas = Math.floor(minutos / 60)
  return `${horas}h ${String(minutos % 60).padStart(2, '0')}min`
}

function Campo({ rotulo, valor }: { rotulo: string; valor: string | number }) {
  return <div className="fc-detalhes-campo"><span>{rotulo}</span><strong>{valor}</strong></div>
}

export default function DetalhesViagem({ id, token, locacoes, equipamentos, onFechar, onSessaoExpirada }: Props) {
  const [viagem, setViagem] = useState<ViagemApi | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    const controlador = new AbortController()
    async function consultar() {
      setCarregando(true)
      setErro('')
      setViagem(null)
      try {
        const resposta = await fetch(`/api/viagens/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controlador.signal,
        })
        if (resposta.status === 401) {
          onSessaoExpirada()
          return
        }
        if (resposta.status === 404) throw new Error('Esta viagem não foi encontrada.')
        if (!resposta.ok) throw new Error(`Falha ao consultar viagem (HTTP ${resposta.status}).`)
        const dados = (await resposta.json()) as ViagemApi
        if (!controlador.signal.aborted) setViagem(dados)
      } catch (falha) {
        if (!controlador.signal.aborted) setErro(falha instanceof Error ? falha.message : 'Falha ao carregar detalhes.')
      } finally {
        if (!controlador.signal.aborted) setCarregando(false)
      }
    }
    void consultar()
    return () => controlador.abort()
  }, [id, token, onSessaoExpirada])

  useEffect(() => {
    const fecharEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') onFechar()
    }
    window.addEventListener('keydown', fecharEscape)
    return () => window.removeEventListener('keydown', fecharEscape)
  }, [onFechar])

  const locacao = locacoes.find(l => l.id === viagem?.locacaoId)
  // O DTO de viagem fornece o ID da alocação, não o ID do equipamento correspondente.
  // Não presumimos que sejam o mesmo registro.
  const equipamentoCarga = equipamentos.find(e => e.id === viagem?.equipamentoCargaId)

  return (
    <div className="fc-detalhes-overlay" role="presentation" onMouseDown={evento => {
      if (evento.target === evento.currentTarget) onFechar()
    }}>
      <section className="fc-detalhes-modal" role="dialog" aria-modal="true" aria-labelledby="fc-detalhes-titulo">
        <header className="fc-detalhes-topo">
          <div>
            <h3 id="fc-detalhes-titulo">Detalhes da viagem #{id}</h3>
            <p>Consulta operacional — dados da API</p>
          </div>
          <button type="button" onClick={onFechar} aria-label="Fechar detalhes" className="fc-detalhes-fechar">×</button>
        </header>
        {carregando && <p className="fc-detalhes-mensagem" role="status">Carregando viagem...</p>}
        {erro && <p className="fc-detalhes-erro" role="alert">{erro}</p>}
        {viagem && <div className="fc-detalhes-conteudo">
          <div className="fc-detalhes-status"><span className="fc-detalhes-selo">{viagem.status.replaceAll('_', ' ')}</span></div>
          <h4>Identificação e operação</h4>
          <div className="fc-detalhes-grid">
            <Campo rotulo="Código" valor={viagem.codigo} />
            <Campo rotulo="ID" valor={viagem.id} />
            <Campo rotulo="Locação" valor={locacao ? `${locacao.codigo} (ID ${locacao.id})` : `ID ${viagem.locacaoId}`} />
            <Campo rotulo="Alocação do equipamento" valor={`ID ${viagem.alocacaoEquipamentoId}`} />
            <Campo rotulo="Origem" valor={`Polígono ID ${viagem.origemPoligonoId}`} />
            <Campo rotulo="Destino" valor={`Polígono ID ${viagem.destinoPoligonoId}`} />
            <Campo rotulo="Equipamento de carga" valor={viagem.equipamentoCargaId == null ? 'Não informado' : equipamentoCarga ? `${equipamentoCarga.codigo} — ${equipamentoCarga.nome}` : `ID ${viagem.equipamentoCargaId}`} />
            <Campo rotulo="Litologia" valor={viagem.litologiaId == null ? 'Não informada' : `ID ${viagem.litologiaId}`} />
            <Campo rotulo="Massa" valor={viagem.massa == null ? 'Não informada' : `${viagem.massa.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} t`} />
          </div>
          <h4>Horários e rastreabilidade</h4>
          <div className="fc-detalhes-grid">
            <Campo rotulo="Início" valor={formatoData(viagem.inicio)} />
            <Campo rotulo="Fim" valor={viagem.fim ? formatoData(viagem.fim) : 'Em andamento'} />
            <Campo rotulo="Duração" valor={duracao(viagem.inicio, viagem.fim)} />
            <Campo rotulo="Criado em" valor={formatoData(viagem.criadoEm)} />
          </div>
          <p className="fc-detalhes-nota">Histórico de eventos e nomes dos polígonos ainda não estão disponíveis nesta consulta da API.</p>
        </div>}
        <footer className="fc-detalhes-rodape"><button type="button" onClick={onFechar}>Fechar</button></footer>
      </section>
    </div>
  )
}

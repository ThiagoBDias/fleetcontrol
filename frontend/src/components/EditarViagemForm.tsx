import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { LocacaoApi } from '../services/locacoes'
import type { ViagemApi } from '../services/viagens'
import { editarViagem } from '../services/viagens'
import { buscarLitologias, type LitologiaApi } from '../services/litologias'
import './EditarViagemForm.css'

type Props = {
  viagem: ViagemApi
  token: string
  locacoes: LocacaoApi[]
  onFechar: () => void
  onSalva: (viagem: ViagemApi) => void
  onSessaoExpirada: () => void
}

export default function EditarViagemForm({ viagem, token, locacoes, onFechar, onSalva, onSessaoExpirada }: Props) {
  const [massa, setMassa] = useState(viagem.massa === null ? '' : String(viagem.massa))
  const [litologiaId, setLitologiaId] = useState(viagem.litologiaId === null ? '' : String(viagem.litologiaId))
  const [litologias, setLitologias] = useState<LitologiaApi[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const locacao = locacoes.find(l => l.id === viagem.locacaoId)
  const limiteMs = new Date(viagem.criadoEm).getTime() + 24 * 60 * 60 * 1000
  const permitido = viagem.status === 'EM_ANDAMENTO' && Number.isFinite(limiteMs) && Date.now() < limiteMs && new Date(viagem.criadoEm).getTime() <= Date.now()
  const disponiveis = useMemo(() => litologias.filter(l => l.ativo && l.minaId === locacao?.minaId), [litologias, locacao?.minaId])

  useEffect(() => {
    let ativo = true
    buscarLitologias(token).then(dados => {
      if (ativo) setLitologias(dados)
    }).catch(falha => {
      if (!ativo) return
      const mensagem = falha instanceof Error ? falha.message : 'Falha ao consultar litologias.'
      if (/HTTP 401|Sessão expirada/i.test(mensagem)) onSessaoExpirada()
      else setErro(mensagem)
    }).finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [token, onSessaoExpirada])

  useEffect(() => {
    const fechar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape' && !salvando) onFechar()
    }
    window.addEventListener('keydown', fechar)
    return () => window.removeEventListener('keydown', fechar)
  }, [onFechar, salvando])

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (salvando) return
    setErro('')
    if (!permitido) { setErro('O prazo de edição expirou ou a viagem foi finalizada.'); return }
    const textoMassa = massa.trim()
    const numeroMassa = textoMassa ? Number(textoMassa.replace(',', '.')) : null
    if (numeroMassa !== null && (!Number.isFinite(numeroMassa) || numeroMassa < 0 || numeroMassa > 999999999 || Math.round(numeroMassa * 100) !== numeroMassa * 100)) {
      setErro('Massa inválida. Informe de 0 a 999999999, com até duas casas decimais.')
      return
    }
    const numeroLitologia = litologiaId ? Number(litologiaId) : null
    if (numeroLitologia !== null && !disponiveis.some(l => l.id === numeroLitologia)) {
      setErro('Selecione uma litologia ativa da mina correspondente.')
      return
    }
    setSalvando(true)
    try {
      const atualizada = await editarViagem(token, viagem.id, { massa: numeroMassa, litologiaId: numeroLitologia })
      onSalva(atualizada)
    } catch (falha) {
      const mensagem = falha instanceof Error ? falha.message : 'Falha ao editar viagem.'
      if (/Sessão expirada|HTTP 401/i.test(mensagem)) onSessaoExpirada()
      else setErro(mensagem)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="fc-editar-overlay" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget && !salvando) onFechar() }}>
      <section className="fc-editar-modal" role="dialog" aria-modal="true" aria-labelledby="fc-editar-titulo">
        <header className="fc-editar-topo">
          <div><h3 id="fc-editar-titulo">Editar viagem #{viagem.id}</h3><p>Correção de massa e litologia • até 24 horas da criação</p></div>
          <button type="button" onClick={onFechar} disabled={salvando} aria-label="Fechar">×</button>
        </header>
        <form onSubmit={salvar}>
          <div className="fc-editar-campos">
            <label>Massa (toneladas) — opcional
              <input type="text" inputMode="decimal" value={massa} onChange={e => { setMassa(e.target.value); setErro('') }} placeholder="Ex.: 28,50" disabled={salvando || !permitido} />
            </label>
            <label>Litologia — opcional
              <select value={litologiaId} onChange={e => { setLitologiaId(e.target.value); setErro('') }} disabled={carregando || salvando || !permitido || !locacao}>
                <option value="">Não informada</option>
                {disponiveis.map(l => <option key={l.id} value={l.id}>{l.nome}{l.tipo ? ` — ${l.tipo}` : ''}</option>)}
              </select>
            </label>
          </div>
          {!locacao && <p className="fc-editar-erro">Locação não carregada. Reabra o painel depois de carregar as locações.</p>}
          {!permitido && <p className="fc-editar-erro">Edição indisponível: viagem finalizada ou fora das 24 horas permitidas.</p>}
          {erro && <p className="fc-editar-erro" role="alert">{erro}</p>}
          <p className="fc-editar-nota">Campos vazios serão salvos como não informados. O servidor confirma o prazo e as regras antes de atualizar o banco.</p>
          <footer className="fc-editar-acoes">
            <button type="button" onClick={onFechar} disabled={salvando}>Cancelar</button>
            <button type="submit" disabled={salvando || carregando || !locacao || !permitido || Boolean(erro)}>{salvando ? 'Salvando...' : 'Salvar alterações'}</button>
          </footer>
        </form>
      </section>
    </div>
  )
}

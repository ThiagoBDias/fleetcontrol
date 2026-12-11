import { useEffect, useMemo, useState } from 'react'
import './App.css'
import MapaOperacional from './components/MapaOperacional'
import { buscarEquipamentos, type EquipamentoApi } from './services/equipamentos'
import { buscarLocacoes, type LocacaoApi } from './services/locacoes'

type Pagina = 'Visão geral' | 'Equipamentos' | 'Locações' | 'Viagens'
type Status = 'ATIVO' | 'MANUTENCAO' | 'BLOQUEADO' | 'ATIVA' | 'FINALIZADA' | 'EM_ANDAMENTO'

const paginas: Pagina[] = ['Visão geral', 'Equipamentos', 'Locações', 'Viagens']

// Locações, viagens e mapa continuam com registros fictícios de demonstração.
const locacoes: { id: number; codigo: string; mina: string; origem: string; destino: string; inicio: string; status: Status }[] = [
  { id: 1, codigo: 'LOC-001', mina: 'Mina Norte', origem: 'Frente A', destino: 'Britador 01', inicio: '02/12/2026', status: 'ATIVA' },
  { id: 2, codigo: 'LOC-002', mina: 'Mina Sul', origem: 'Frente B', destino: 'Pilha de Estéril', inicio: '03/12/2026', status: 'ATIVA' },
  { id: 3, codigo: 'LOC-003', mina: 'Mina Norte', origem: 'Frente C', destino: 'Britador 02', inicio: '04/12/2026', status: 'FINALIZADA' },
]

const viagens: { id: number; codigo: string; locacao: string; equipamento: string; origem: string; destino: string; massa: number; inicio: string; status: Status }[] = [
  { id: 1, codigo: 'VG-001', locacao: 'LOC-001', equipamento: 'CAM-001', origem: 'Frente A', destino: 'Britador 01', massa: 28.5, inicio: '09/12 07:15', status: 'EM_ANDAMENTO' },
  { id: 2, codigo: 'VG-002', locacao: 'LOC-001', equipamento: 'CAM-002', origem: 'Frente A', destino: 'Britador 01', massa: 31.2, inicio: '09/12 07:32', status: 'FINALIZADA' },
  { id: 3, codigo: 'VG-003', locacao: 'LOC-002', equipamento: 'CAM-003', origem: 'Frente B', destino: 'Pilha de Estéril', massa: 25.1, inicio: '09/12 08:05', status: 'EM_ANDAMENTO' },
  { id: 4, codigo: 'VG-004', locacao: 'LOC-001', equipamento: 'CAM-001', origem: 'Frente A', destino: 'Britador 01', massa: 29.4, inicio: '09/12 06:42', status: 'FINALIZADA' },
]

function StatusTag({ valor }: { valor: string }) {
  const tipo = valor === 'ATIVO' || valor === 'ATIVA' || valor === 'FINALIZADA'
    ? 'positivo'
    : valor === 'EM_ANDAMENTO'
      ? 'andamento'
      : 'atencao'
  return <span className={`status status-${tipo}`}>{valor.replaceAll('_', ' ')}</span>
}

function App() {
  const [pagina, setPagina] = useState<Pagina>('Visão geral')
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('TODOS')
  const [equipamentos, setEquipamentos] = useState<EquipamentoApi[]>([])
  const [carregandoEquipamentos, setCarregandoEquipamentos] = useState(true)
  const [erroEquipamentos, setErroEquipamentos] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true

    async function carregar() {
      try {
        const dados = await buscarEquipamentos()
        if (ativo) {
          setEquipamentos(dados)
          setErroEquipamentos(null)
        }
      } catch (erro) {
        if (ativo) {
          setErroEquipamentos(erro instanceof Error ? erro.message : 'Falha ao carregar equipamentos.')
        }
      } finally {
        if (ativo) setCarregandoEquipamentos(false)
      }
    }

    void carregar()
    return () => { ativo = false }
  }, [])

  function mudarPagina(novaPagina: Pagina) {
    setPagina(novaPagina)
    setBusca('')
    setFiltroStatus('TODOS')
  }

  const resumo = [
    {
      titulo: 'Equipamentos',
      valor: carregandoEquipamentos || erroEquipamentos ? '—' : equipamentos.length,
      detalhe: carregandoEquipamentos ? 'Carregando API...' : erroEquipamentos ? 'API indisponível' : `${equipamentos.filter(e => e.status === 'ATIVO' && !e.bloqueado).length} ativos (API)`,
    },
    { titulo: 'Locações ativas', valor: locacoes.filter(l => l.status === 'ATIVA').length, detalhe: 'Dados fictícios' },
    { titulo: 'Viagens em andamento', valor: viagens.filter(v => v.status === 'EM_ANDAMENTO').length, detalhe: 'Dados fictícios' },
    { titulo: 'Viagens finalizadas', valor: viagens.filter(v => v.status === 'FINALIZADA').length, detalhe: 'Dados fictícios' },
  ]

  const registros = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')
    if (pagina === 'Equipamentos') {
      return equipamentos.filter(item =>
        Object.values(item).some(valor => String(valor).toLocaleLowerCase('pt-BR').includes(termo)) &&
        (filtroStatus === 'TODOS' || (item.bloqueado ? 'BLOQUEADO' : item.status) === filtroStatus)
      )
    }
    const base = pagina === 'Locações' ? locacoes : viagens
    return base.filter(item =>
      Object.values(item).some(valor => String(valor).toLocaleLowerCase('pt-BR').includes(termo)) &&
      (filtroStatus === 'TODOS' || item.status === filtroStatus)
    )
  }, [pagina, busca, filtroStatus, equipamentos])

  const opcoesStatus = pagina === 'Equipamentos'
    ? ['ATIVO', 'MANUTENCAO', 'BLOQUEADO']
    : pagina === 'Locações'
      ? ['ATIVA', 'FINALIZADA']
      : ['EM_ANDAMENTO', 'FINALIZADA']

  return (
    <div className="app">
      <header className="cabecalho">
        <div className="marca"><span className="marca-icone">FC</span><div><h1>FleetControl</h1><span>Painel de gestão operacional</span></div></div>
        <span className="ambiente">DEMONSTRAÇÃO</span>
      </header>

      <main className="conteudo">
        <nav className="navegacao" aria-label="Navegação principal">
          {paginas.map(item => (
            <button key={item} type="button" className={pagina === item ? 'aba ativa' : 'aba'}
              aria-current={pagina === item ? 'page' : undefined} onClick={() => mudarPagina(item)}>{item}</button>
          ))}
        </nav>

        <div className="topo-pagina">
          <div><h2>{pagina}</h2><p>{pagina === 'Visão geral' ? 'Indicadores e movimentações da operação' : `Consulta de ${pagina.toLocaleLowerCase('pt-BR')}`}</p></div>
          <span className="indicador-demo">{pagina === 'Equipamentos' ? 'Dados da API local' : 'Demonstração'}</span>
        </div>

        {pagina === 'Visão geral' ? (
          <>
            <MapaOperacional />
            <section className="indicadores" aria-label="Indicadores operacionais">
              {resumo.map(item => (
                <article className="indicador" key={item.titulo}>
                  <h3>{item.titulo}</h3><strong>{item.valor}</strong><p>{item.detalhe}</p>
                </article>
              ))}
            </section>
            <section className="painel-destaque">
              <div><h3>Viagens recentes</h3><p>Registros fictícios para demonstrar a interface.</p></div>
              <button className="botao-secundario" onClick={() => mudarPagina('Viagens')}>Ver todas as viagens</button>
            </section>
            <div className="tabela-container">
              <table className="tabela"><thead><tr><th>Viagem</th><th>Equipamento</th><th>Locação</th><th>Massa (t)</th><th>Status</th></tr></thead>
                <tbody>{viagens.slice(0, 3).map(v => <tr key={v.id}><td className="destaque-celula">{v.codigo}</td><td>{v.equipamento}</td><td>{v.locacao}</td><td>{v.massa.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td><td><StatusTag valor={v.status} /></td></tr>)}</tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="filtros">
              <input type="search" value={busca} onChange={e => setBusca(e.target.value)} className="campo-busca"
                placeholder={`Buscar ${pagina.toLocaleLowerCase('pt-BR')}...`} aria-label={`Buscar ${pagina.toLocaleLowerCase('pt-BR')}`} />
              <select className="filtro-status" aria-label="Filtrar por status" value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)}>
                <option value="TODOS">Todos os status</option>
                {opcoesStatus.map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
              </select>
              <span className="total-registros">{pagina === 'Equipamentos' && (carregandoEquipamentos || erroEquipamentos) ? '—' : registros.length} registro(s)</span>
            </div>
            {pagina === 'Equipamentos' && carregandoEquipamentos ? (
              <div className="tabela-container"><p className="sem-resultados">Carregando equipamentos da API...</p></div>
            ) : pagina === 'Equipamentos' && erroEquipamentos ? (
              <div className="tabela-container"><p className="sem-resultados" role="alert">Não foi possível consultar a API: {erroEquipamentos}. Verifique se o backend está ligado.</p></div>
            ) : (
              <div className="tabela-container">
                <table className="tabela"><thead><tr>
                  {pagina === 'Equipamentos' ? <><th>Código</th><th>Equipamento</th><th>Modelo ID</th><th>Mina ID</th><th>Status</th></> :
                    pagina === 'Locações' ? <><th>Código</th><th>Mina</th><th>Origem</th><th>Destino</th><th>Início</th><th>Status</th></> :
                      <><th>Viagem</th><th>Equipamento</th><th>Locação</th><th>Origem / Destino</th><th>Massa (t)</th><th>Status</th></>}
                </tr></thead><tbody>
                    {registros.length === 0 ? <tr><td className="sem-resultados" colSpan={pagina === 'Equipamentos' ? 5 : 6}>Nenhum registro encontrado. Ajuste a busca ou o filtro.</td></tr> :
                      pagina === 'Equipamentos' ? (registros as EquipamentoApi[]).map(e => <tr key={e.id}><td className="destaque-celula">{e.codigo}</td><td>{e.nome}</td><td>{e.modeloId}</td><td>{e.minaId}</td><td><StatusTag valor={e.bloqueado ? 'BLOQUEADO' : e.status} /></td></tr>) :
                        pagina === 'Locações' ? (registros as typeof locacoes).map(l => <tr key={l.id}><td className="destaque-celula">{l.codigo}</td><td>{l.mina}</td><td>{l.origem}</td><td>{l.destino}</td><td>{l.inicio}</td><td><StatusTag valor={l.status} /></td></tr>) :
                          (registros as typeof viagens).map(v => <tr key={v.id}><td className="destaque-celula">{v.codigo}</td><td>{v.equipamento}</td><td>{v.locacao}</td><td>{v.origem} → {v.destino}</td><td>{v.massa.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td><td><StatusTag valor={v.status} /></td></tr>)}
                  </tbody></table>
              </div>
            )}
          </>
        )}
        <p className="aviso">Ambiente demonstrativo — equipamentos consultados na API local; mapa, locações e viagens ainda utilizam dados fictícios.</p>
      </main>
    </div>
  )
}

export default App

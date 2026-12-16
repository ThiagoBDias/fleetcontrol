import { useMemo, useState } from 'react'
import MapaOperacional from './components/MapaOperacional'
import './App.css'

type Pagina = 'Visão geral' | 'Equipamentos' | 'Locações' | 'Viagens'
const paginas: Pagina[] = ['Visão geral', 'Equipamentos', 'Locações', 'Viagens']

// Exclusivamente demonstrativos: nenhum dado ou chamada à API real.
const equipamentos = [
  { id: 1, codigo: 'CAM-001', nome: 'Caminhão 01', modelo: 'Transporte', mina: 'Mina Norte', status: 'ATIVO' },
  { id: 2, codigo: 'CAM-002', nome: 'Caminhão 02', modelo: 'Transporte', mina: 'Mina Norte', status: 'ATIVO' },
  { id: 3, codigo: 'ESC-001', nome: 'Escavadeira 01', modelo: 'Carga', mina: 'Mina Sul', status: 'MANUTENCAO' },
  { id: 4, codigo: 'CAM-003', nome: 'Caminhão 03', modelo: 'Transporte', mina: 'Mina Sul', status: 'ATIVO' },
  { id: 5, codigo: 'ESC-002', nome: 'Escavadeira 02', modelo: 'Carga', mina: 'Mina Norte', status: 'ATIVO' },
]
const locacoes = [
  { id: 1, codigo: 'LOC-001', mina: 'Mina Norte', origem: 'Frente A', destino: 'Britador 01', inicio: '02/12/2026', status: 'ATIVA' },
  { id: 2, codigo: 'LOC-002', mina: 'Mina Sul', origem: 'Frente B', destino: 'Pilha de Estéril', inicio: '03/12/2026', status: 'ATIVA' },
  { id: 3, codigo: 'LOC-003', mina: 'Mina Norte', origem: 'Frente C', destino: 'Britador 02', inicio: '04/12/2026', status: 'FINALIZADA' },
]
const viagens = [
  { id: 1, codigo: 'VG-001', locacao: 'LOC-001', equipamento: 'CAM-001', origem: 'Frente A', destino: 'Britador 01', massa: 28.5, status: 'EM_ANDAMENTO' },
  { id: 2, codigo: 'VG-002', locacao: 'LOC-001', equipamento: 'CAM-002', origem: 'Frente A', destino: 'Britador 01', massa: 31.2, status: 'FINALIZADA' },
  { id: 3, codigo: 'VG-003', locacao: 'LOC-002', equipamento: 'CAM-003', origem: 'Frente B', destino: 'Pilha de Estéril', massa: 25.1, status: 'EM_ANDAMENTO' },
  { id: 4, codigo: 'VG-004', locacao: 'LOC-001', equipamento: 'CAM-001', origem: 'Frente A', destino: 'Britador 01', massa: 29.4, status: 'FINALIZADA' },
]

function StatusTag({ valor }: { valor: string }) {
  const tipo = ['ATIVO', 'ATIVA', 'FINALIZADA'].includes(valor) ? 'positivo' : valor === 'EM_ANDAMENTO' ? 'andamento' : 'atencao'
  return <span className={`status status-${tipo}`}>{valor.replaceAll('_', ' ')}</span>
}

export default function AppDemo() {
  const [pagina, setPagina] = useState<Pagina>('Visão geral')
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('TODOS')

  function mudarPagina(proxima: Pagina) {
    setPagina(proxima)
    setBusca('')
    setFiltroStatus('TODOS')
  }

  const resumo = [
    { titulo: 'Equipamentos', valor: equipamentos.length, detalhe: `${equipamentos.filter(e => e.status === 'ATIVO').length} ativos (demo)` },
    { titulo: 'Locações ativas', valor: locacoes.filter(l => l.status === 'ATIVA').length, detalhe: 'Dados fictícios' },
    { titulo: 'Viagens em andamento', valor: viagens.filter(v => v.status === 'EM_ANDAMENTO').length, detalhe: 'Dados fictícios' },
    { titulo: 'Viagens finalizadas', valor: viagens.filter(v => v.status === 'FINALIZADA').length, detalhe: 'Dados fictícios' },
  ]

  const registros = useMemo(() => {
    const texto = busca.trim().toLocaleLowerCase('pt-BR')
    const base = pagina === 'Equipamentos' ? equipamentos : pagina === 'Locações' ? locacoes : viagens
    return base.filter(item =>
      Object.values(item).some(v => String(v).toLocaleLowerCase('pt-BR').includes(texto)) &&
      (filtroStatus === 'TODOS' || item.status === filtroStatus)
    )
  }, [pagina, busca, filtroStatus])

  const opcoesStatus = pagina === 'Equipamentos'
    ? ['ATIVO', 'MANUTENCAO']
    : pagina === 'Locações' ? ['ATIVA', 'FINALIZADA'] : ['EM_ANDAMENTO', 'FINALIZADA']

  return (
    <div className="app">
      <header className="cabecalho">
        <div className="marca"><span className="marca-icone">FC</span><div><h1>FleetControl</h1><span>Painel de gestão operacional</span></div></div>
        <span className="ambiente">DEMONSTRAÇÃO</span>
      </header>
      <main className="conteudo">
        <nav className="navegacao" aria-label="Navegação principal">
          {paginas.map(item => <button key={item} type="button" className={pagina === item ? 'aba ativa' : 'aba'} aria-current={pagina === item ? 'page' : undefined} onClick={() => mudarPagina(item)}>{item}</button>)}
        </nav>
        <div className="topo-pagina">
          <div><h2>{pagina}</h2><p>{pagina === 'Visão geral' ? 'Indicadores e movimentações da operação' : `Consulta demonstrativa de ${pagina.toLocaleLowerCase('pt-BR')}`}</p></div>
          <span className="indicador-demo">Dados fictícios</span>
        </div>
        {pagina === 'Visão geral' ? <>
          <MapaOperacional />
          <section className="indicadores" aria-label="Indicadores operacionais">
            {resumo.map(item => <article className="indicador" key={item.titulo}><h3>{item.titulo}</h3><strong>{item.valor}</strong><p>{item.detalhe}</p></article>)}
          </section>
          <section className="painel-destaque"><div><h3>Viagens recentes</h3><p>Registros fictícios para demonstrar a interface.</p></div><button className="botao-secundario" onClick={() => mudarPagina('Viagens')}>Ver todas as viagens</button></section>
          <div className="tabela-container"><table className="tabela"><thead><tr><th>Viagem</th><th>Equipamento</th><th>Locação</th><th>Massa (t)</th><th>Status</th></tr></thead><tbody>
            {viagens.slice(0, 3).map(v => <tr key={v.id}><td className="destaque-celula">{v.codigo}</td><td>{v.equipamento}</td><td>{v.locacao}</td><td>{v.massa.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td><td><StatusTag valor={v.status} /></td></tr>)}
          </tbody></table></div>
        </> : <>
          <div className="filtros">
            <input type="search" className="campo-busca" value={busca} onChange={e => setBusca(e.target.value)} placeholder={`Buscar ${pagina.toLocaleLowerCase('pt-BR')}...`} aria-label={`Buscar ${pagina.toLocaleLowerCase('pt-BR')}`} />
            <select className="filtro-status" value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)} aria-label="Filtrar por status"><option value="TODOS">Todos os status</option>{opcoesStatus.map(s => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}</select>
            <span className="total-registros">{registros.length} registro(s)</span>
          </div>
          <div className="tabela-container"><table className="tabela"><thead><tr>
            {pagina === 'Equipamentos' ? <><th>Código</th><th>Equipamento</th><th>Tipo</th><th>Mina</th><th>Status</th></> : pagina === 'Locações' ? <><th>Código</th><th>Mina</th><th>Origem</th><th>Destino</th><th>Início</th><th>Status</th></> : <><th>Viagem</th><th>Equipamento</th><th>Locação</th><th>Origem / Destino</th><th>Massa (t)</th><th>Status</th></>}
          </tr></thead><tbody>
            {registros.length === 0 ? <tr><td className="sem-resultados" colSpan={pagina === 'Equipamentos' ? 5 : 6}>Nenhum registro encontrado.</td></tr> : pagina === 'Equipamentos' ? (registros as typeof equipamentos).map(e => <tr key={e.id}><td className="destaque-celula">{e.codigo}</td><td>{e.nome}</td><td>{e.modelo}</td><td>{e.mina}</td><td><StatusTag valor={e.status} /></td></tr>) : pagina === 'Locações' ? (registros as typeof locacoes).map(l => <tr key={l.id}><td className="destaque-celula">{l.codigo}</td><td>{l.mina}</td><td>{l.origem}</td><td>{l.destino}</td><td>{l.inicio}</td><td><StatusTag valor={l.status} /></td></tr>) : (registros as typeof viagens).map(v => <tr key={v.id}><td className="destaque-celula">{v.codigo}</td><td>{v.equipamento}</td><td>{v.locacao}</td><td>{v.origem} → {v.destino}</td><td>{v.massa.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td><td><StatusTag valor={v.status} /></td></tr>)}
          </tbody></table></div>
        </>}
        <p className="aviso">Ambiente demonstrativo — dados fictícios, sem conexão com a API ou com o Supabase.</p>
      </main>
    </div>
  )
}

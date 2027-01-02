import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './Login.css'
import { realizarLogin } from './services/auth'
import { ApiUnauthorizedError } from './services/api'
import './App.css'
import MapaOperacional from './components/MapaOperacional'
import { buscarEquipamentos, type EquipamentoApi } from './services/equipamentos'
import { buscarLocacoes, type LocacaoApi } from './services/locacoes'
import { buscarViagens, type ViagemApi } from './services/viagens'
import NovaViagemForm from './components/NovaViagemForm'
import DetalhesViagem from './components/DetalhesViagem'
import EditarViagemForm from './components/EditarViagemForm'
import CancelarViagemForm from './components/CancelarViagemForm'

type Pagina = 'Visão geral' | 'Equipamentos' | 'Locações' | 'Viagens'
const paginas: Pagina[] = ['Visão geral', 'Equipamentos', 'Locações', 'Viagens']

function StatusTag({ valor }: { valor: string }) {
  const tipo = valor === 'ATIVO' || valor === 'ATIVA' || valor === 'FINALIZADA'
    ? 'positivo'
    : valor === 'EM_ANDAMENTO'
      ? 'andamento'
      : 'atencao'
  return <span className={`status status-${tipo}`}>{valor.replaceAll('_', ' ')}</span>
}

function Painel({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [pagina, setPagina] = useState<Pagina>('Visão geral')
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('TODOS')
  const [equipamentos, setEquipamentos] = useState<EquipamentoApi[]>([])
  const [carregandoEquipamentos, setCarregandoEquipamentos] = useState(true)
  const [erroEquipamentos, setErroEquipamentos] = useState<string | null>(null)
  const [locacoesApi, setLocacoesApi] = useState<LocacaoApi[]>([])
  const [carregandoLocacoes, setCarregandoLocacoes] = useState(true)
  const [erroLocacoes, setErroLocacoes] = useState<string | null>(null)
  const [viagens, setViagens] = useState<ViagemApi[]>([])
  const [carregandoViagens, setCarregandoViagens] = useState(true)
  const [erroViagens, setErroViagens] = useState<string | null>(null)
  const [formNovaViagemAberto, setFormNovaViagemAberto] = useState(false)
  const [viagemDetalhesId, setViagemDetalhesId] = useState<number | null>(null)
  const [viagemEditar, setViagemEditar] = useState<ViagemApi | null>(null)
  const [viagemCancelar, setViagemCancelar] = useState<ViagemApi | null>(null)

  useEffect(() => {
    let ativo = true

    async function carregar() {
      try {
        const dados = await buscarEquipamentos(token)
        if (ativo) {
          setEquipamentos(dados)
          setErroEquipamentos(null)
        }
      } catch (erro) {
        if (ativo && erro instanceof ApiUnauthorizedError) {
          onLogout()
          return
        }
        if (ativo) {
          setErroEquipamentos(erro instanceof Error ? erro.message : 'Falha ao carregar equipamentos.')
        }
      } finally {
        if (ativo) setCarregandoEquipamentos(false)
      }
    }

    void carregar()
    return () => { ativo = false }
  }, [token, onLogout])

  useEffect(() => {
    let ativo = true

    async function carregarLocacoes() {
      try {
        const dados = await buscarLocacoes(token)
        if (ativo) {
          setLocacoesApi(dados)
          setErroLocacoes(null)
        }
      } catch (erro) {
        if (ativo && erro instanceof ApiUnauthorizedError) {
          onLogout()
          return
        }
        if (ativo) {
          setErroLocacoes(erro instanceof Error ? erro.message : 'Falha ao carregar locações.')
        }
      } finally {
        if (ativo) setCarregandoLocacoes(false)
      }
    }

    void carregarLocacoes()
    return () => { ativo = false }
  }, [token, onLogout])

  useEffect(() => {
    let ativo = true

    async function carregarViagens() {
      try {
        const dados = await buscarViagens(token)
        if (ativo) {
          setViagens(dados)
          setErroViagens(null)
        }
      } catch (erro) {
        if (ativo && erro instanceof ApiUnauthorizedError) {
          onLogout()
          return
        }
        if (ativo) {
          setErroViagens(erro instanceof Error ? erro.message : 'Falha ao carregar viagens.')
        }
      } finally {
        if (ativo) setCarregandoViagens(false)
      }
    }

    void carregarViagens()
    return () => { ativo = false }
  }, [token, onLogout])

  function mudarPagina(novaPagina: Pagina) {
    setPagina(novaPagina)
    setBusca('')
    setFiltroStatus('TODOS')
    setFormNovaViagemAberto(false)
    setViagemDetalhesId(null)
    setViagemEditar(null)
    setViagemCancelar(null)
  }

  const resumo = [
    {
      titulo: 'Equipamentos',
      valor: carregandoEquipamentos || erroEquipamentos ? '—' : equipamentos.length,
      detalhe: carregandoEquipamentos ? 'Carregando API...' : erroEquipamentos ? 'API indisponível' : `${equipamentos.filter(e => e.status === 'ATIVO' && !e.bloqueado).length} ativos (API)`,
    },
    { titulo: 'Locações ativas', valor: carregandoLocacoes || erroLocacoes ? '—' : locacoesApi.filter(l => l.status === 'ATIVA').length, detalhe: carregandoLocacoes ? 'Carregando API...' : erroLocacoes ? 'API indisponível' : 'Dados da API local' },
    { titulo: 'Viagens em andamento', valor: carregandoViagens || erroViagens ? '—' : viagens.filter(v => v.status === 'EM_ANDAMENTO').length, detalhe: carregandoViagens ? 'Carregando API...' : erroViagens ? 'API indisponível' : 'Dados da API local' },
    { titulo: 'Viagens finalizadas', valor: carregandoViagens || erroViagens ? '—' : viagens.filter(v => v.status === 'FINALIZADA').length, detalhe: carregandoViagens ? 'Carregando API...' : erroViagens ? 'API indisponível' : 'Dados da API local' },
  ]

  const registros = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')
    if (pagina === 'Equipamentos') {
      return equipamentos.filter(item =>
        Object.values(item).some(valor => String(valor).toLocaleLowerCase('pt-BR').includes(termo)) &&
        (filtroStatus === 'TODOS' || (item.bloqueado ? 'BLOQUEADO' : item.status) === filtroStatus)
      )
    }
    if (pagina === 'Locações') {
      return locacoesApi.filter(item =>
        Object.values(item).some(valor => String(valor).toLocaleLowerCase('pt-BR').includes(termo)) &&
        (filtroStatus === 'TODOS' || item.status === filtroStatus)
      )
    }
    return viagens.filter(item =>
      Object.values(item).some(valor => String(valor).toLocaleLowerCase('pt-BR').includes(termo)) &&
      (filtroStatus === 'TODOS' || item.status === filtroStatus)
    )
  }, [pagina, busca, filtroStatus, equipamentos, locacoesApi, viagens])

  const opcoesStatus = pagina === 'Equipamentos'
    ? ['ATIVO', 'MANUTENCAO', 'BLOQUEADO']
    : pagina === 'Locações'
      ? ['ATIVA', 'FINALIZADA']
      : ['EM_ANDAMENTO', 'FINALIZADA', 'CANCELADA']

  return (
    <div className="app">
      <header className="cabecalho">
        <div className="marca"><span className="marca-icone">FC</span><div><h1>FleetControl</h1><span>Painel de gestão operacional</span></div></div>
        <button type="button" className="sair-botao" onClick={onLogout}>Sair</button>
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
          <span className="indicador-demo">{pagina === 'Visão geral' ? 'API local + mapa demo' : 'Dados da API local'}</span>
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
              <div><h3>Viagens recentes</h3><p>Registros consultados na API local.</p></div>
              <button className="botao-secundario" onClick={() => mudarPagina('Viagens')}>Ver todas as viagens</button>
            </section>
            {carregandoViagens ? (
              <div className="tabela-container"><p className="sem-resultados">Carregando viagens da API...</p></div>
            ) : erroViagens ? (
              <div className="tabela-container"><p className="sem-resultados" role="alert">Não foi possível consultar viagens: {erroViagens}.</p></div>
            ) : (
              <div className="tabela-container">
                <table className="tabela">
                  <thead><tr><th>ID</th><th>Código</th><th>Locação ID</th><th>Massa (t)</th><th>Status</th></tr></thead>
                  <tbody>
                    {viagens.length === 0 ? (
                      <tr><td colSpan={5} className="sem-resultados">Nenhuma viagem cadastrada.</td></tr>
                    ) : viagens.slice(0, 3).map(v => (
                      <tr key={v.id}>
                        <td className="destaque-celula">{v.id}</td>
                        <td title={v.codigo}>{v.codigo}</td>
                        <td>{v.locacaoId}</td>
                        <td>{v.massa == null ? '—' : v.massa.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                        <td><StatusTag valor={v.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <>
            {pagina === 'Viagens' && (
              <div className="fc-viagens-acoes">
                <button type="button" className="fc-nova-viagem-botao" onClick={() => setFormNovaViagemAberto(true)}>
                  + Nova viagem
                </button>
              </div>
            )}
            <div className="filtros">
              <input type="search" value={busca} onChange={e => setBusca(e.target.value)} className="campo-busca"
                placeholder={`Buscar ${pagina.toLocaleLowerCase('pt-BR')}...`} aria-label={`Buscar ${pagina.toLocaleLowerCase('pt-BR')}`} />
              <select className="filtro-status" aria-label="Filtrar por status" value={filtroStatus} onChange={e => setFiltroStatus(e.target.value)}>
                <option value="TODOS">Todos os status</option>
                {opcoesStatus.map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
              </select>
              <span className="total-registros">{(pagina === 'Equipamentos' && (carregandoEquipamentos || erroEquipamentos)) || (pagina === 'Locações' && (carregandoLocacoes || erroLocacoes)) || (pagina === 'Viagens' && (carregandoViagens || erroViagens)) ? '—' : registros.length} registro(s)</span>
            </div>
            {pagina === 'Equipamentos' && carregandoEquipamentos ? (
              <div className="tabela-container"><p className="sem-resultados">Carregando equipamentos da API...</p></div>
            ) : pagina === 'Equipamentos' && erroEquipamentos ? (
              <div className="tabela-container"><p className="sem-resultados" role="alert">Não foi possível consultar a API: {erroEquipamentos}. Verifique se o backend está ligado.</p></div>
            ) : pagina === 'Locações' && carregandoLocacoes ? (
              <div className="tabela-container"><p className="sem-resultados">Carregando locações da API...</p></div>
            ) : pagina === 'Locações' && erroLocacoes ? (
              <div className="tabela-container"><p className="sem-resultados" role="alert">Não foi possível consultar as locações: {erroLocacoes}. Verifique se o backend está ligado.</p></div>
            ) : pagina === 'Viagens' && carregandoViagens ? (
              <div className="tabela-container"><p className="sem-resultados">Carregando viagens da API...</p></div>
            ) : pagina === 'Viagens' && erroViagens ? (
              <div className="tabela-container"><p className="sem-resultados" role="alert">Não foi possível consultar viagens: {erroViagens}. Verifique se o backend está ligado.</p></div>
            ) : (
              <div className="tabela-container">
                <table className="tabela"><thead><tr>
                  {pagina === 'Equipamentos' ? <><th>Código</th><th>Equipamento</th><th>Modelo ID</th><th>Mina ID</th><th>Status</th></> :
                    pagina === 'Locações' ? <><th>Código</th><th>Mina ID</th><th>Origem (polígono ID)</th><th>Destino (polígono ID)</th><th>Início</th><th>Status</th></> :
                      <><th>ID</th><th>Código</th><th>Locação ID</th><th>Origem / Destino (IDs)</th><th>Massa (t)</th><th>Status</th><th>Ações</th></>}
                </tr></thead><tbody>
                    {registros.length === 0 ? <tr><td className="sem-resultados" colSpan={pagina === 'Equipamentos' ? 5 : pagina === 'Viagens' ? 7 : 6}>Nenhum registro encontrado. Ajuste a busca ou o filtro.</td></tr> :
                      pagina === 'Equipamentos' ? (registros as EquipamentoApi[]).map(e => <tr key={e.id}><td className="destaque-celula">{e.codigo}</td><td>{e.nome}</td><td>{e.modeloId}</td><td>{e.minaId}</td><td><StatusTag valor={e.bloqueado ? 'BLOQUEADO' : e.status} /></td></tr>) :
                        pagina === 'Locações' ? (registros as LocacaoApi[]).map(l => <tr key={l.id}><td className="destaque-celula">{l.codigo}</td><td>{l.minaId}</td><td>{l.origemPoligonoId}</td><td>{l.destinoPoligonoId}</td><td>{new Date(l.inicio).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</td><td><StatusTag valor={l.status} /></td></tr>) :
                          
(registros as ViagemApi[]).map(v => (
  <tr key={v.id}>
    <td className="destaque-celula">{v.id}</td>
    <td title={v.codigo}>{v.codigo}</td>
    <td>{v.locacaoId}</td>
    <td>{v.origemPoligonoId} → {v.destinoPoligonoId}</td>
    <td>
      {v.massa == null
        ? '—'
        : v.massa.toLocaleString('pt-BR', {
            minimumFractionDigits: 2
          })}
    </td>
    <td><StatusTag valor={v.status} /></td>
    <td>
      <button
        type="button"
        className="fc-detalhes-acao"
        onClick={() => setViagemDetalhesId(v.id)}
        aria-label={`Detalhes da viagem ${v.id}`}
      >
        Detalhes
      </button>

      <button
        type="button"
        className="fc-detalhes-acao"
        style={{ marginLeft: 8 }}
        disabled={
          v.status !== 'EM_ANDAMENTO' ||
          !Number.isFinite(new Date(v.criadoEm).getTime()) ||
          new Date(v.criadoEm).getTime() > Date.now() ||
          Date.now() >= new Date(v.criadoEm).getTime() + 86400000
        }
        title={
          v.status !== 'EM_ANDAMENTO'
            ? 'Viagem não está em andamento'
            : 'Edição disponível somente até 24 horas após o cadastro'
        }
        onClick={() => setViagemEditar(v)}
        aria-label={`Editar viagem ${v.id}`}
      >
        Editar
      </button>

      <button
        type="button"
        className="fc-detalhes-acao"
        style={{ marginLeft: 8 }}
        disabled={v.status !== 'EM_ANDAMENTO'}
        onClick={() => setViagemCancelar(v)}
        aria-label={`Cancelar viagem ${v.id}`}
      >
        Cancelar
      </button>
    </td>
  </tr>
))}

                  </tbody></table>
              </div>
            )}
          </>
        )}
        {pagina === 'Viagens' && viagemDetalhesId !== null && (
          <DetalhesViagem
            id={viagemDetalhesId}
            token={token}
            locacoes={locacoesApi}
            equipamentos={equipamentos}
            onFechar={() => setViagemDetalhesId(null)}
            onSessaoExpirada={onLogout}
          />
        )}
        {pagina === 'Viagens' && viagemEditar !== null && (
          <EditarViagemForm
            viagem={viagemEditar}
            token={token}
            locacoes={locacoesApi}
            onFechar={() => setViagemEditar(null)}
            onSessaoExpirada={onLogout}
            onSalva={atualizada => {
              setViagens(anteriores => anteriores.map(v => v.id === atualizada.id ? atualizada : v))
              setViagemEditar(null)
            }}
          />
        )}
        {pagina === 'Viagens' && viagemCancelar !== null && (
          <CancelarViagemForm
            viagem={viagemCancelar}
            token={token}
            onFechar={() => setViagemCancelar(null)}
            onSessaoExpirada={onLogout}
            onCancelada={atualizada => {
              setViagens(anteriores =>
                anteriores.map(v => v.id === atualizada.id ? atualizada : v)
              )
              setViagemCancelar(null)
            }}
          />
        )}
        {pagina === 'Viagens' && formNovaViagemAberto && (
          <NovaViagemForm
            token={token}
            locacoes={locacoesApi}
            equipamentos={equipamentos}
            onFechar={() => setFormNovaViagemAberto(false)}
            onSessaoExpirada={onLogout}
            onCriada={async () => {
              setCarregandoViagens(true)
              setErroViagens(null)
              try {
                const atualizadas = await buscarViagens(token)
                setViagens(atualizadas)
                setBusca('')
                setFiltroStatus('TODOS')
                setFormNovaViagemAberto(false)
              } catch (erro) {
                if (erro instanceof ApiUnauthorizedError) {
                  onLogout()
                  return
                }
                setErroViagens(erro instanceof Error ? erro.message : 'Falha ao atualizar viagens.')
                setFormNovaViagemAberto(false)
              } finally {
                setCarregandoViagens(false)
              }
            }}
          />
        )}
        <p className="aviso">Ambiente de desenvolvimento — equipamentos, locações e viagens consultados na API local; mapa demonstrativo com posições fictícias.</p>
      </main>
    </div>
  )
}

function App() {
  const [sessao, setSessao] = useState<{ token: string; expiresAt: string } | null>(null)
  const [usuario, setUsuario] = useState('admin')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erroLogin, setErroLogin] = useState('')

  // Sem persistência em localStorage/sessionStorage: recarregar a página encerra a sessão.
  function sair() {
    setSessao(null)
    setSenha('')
    setErroLogin('')
  }

  useEffect(() => {
    if (!sessao) return
    const restante = new Date(sessao.expiresAt).getTime() - Date.now()
    if (!Number.isFinite(restante) || restante <= 0) {
      sair()
      return
    }
    const timer = window.setTimeout(() => sair(), restante)
    return () => window.clearTimeout(timer)
  }, [sessao])

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (enviando) return
    setEnviando(true)
    setErroLogin('')
    try {
      const resposta = await realizarLogin(usuario.trim(), senha)
      const validade = new Date(resposta.expiresAt).getTime()
      if (!resposta.accessToken || !Number.isFinite(validade) || validade <= Date.now()) {
        throw new Error('A API retornou uma sessão inválida.')
      }
      setSenha('')
      setSessao({ token: resposta.accessToken, expiresAt: resposta.expiresAt })
    } catch (erro) {
      setErroLogin(erro instanceof Error ? erro.message : 'Falha ao autenticar.')
    } finally {
      setEnviando(false)
    }
  }

  if (sessao) return <Painel token={sessao.token} onLogout={sair} />

  return (
    <main className="login-pagina">
      <form className="login-cartao" onSubmit={entrar}>
        <div className="login-marca">FC</div>
        <h1>FleetControl</h1>
        <p>Acesso privado ao painel operacional</p>
        <label htmlFor="fc-usuario">Usuário</label>
        <input id="fc-usuario" value={usuario} onChange={e => setUsuario(e.target.value)} autoComplete="username" required />
        <label htmlFor="fc-senha">Senha</label>
        <input id="fc-senha" type="password" value={senha} onChange={e => setSenha(e.target.value)} autoComplete="current-password" required />
        {erroLogin && <p className="login-erro" role="alert">{erroLogin}</p>}
        <button type="submit" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
        <small>Ambiente de desenvolvimento • API local</small>
      </form>
    </main>
  )
}

export default App

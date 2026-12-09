
import { useState } from 'react'
import './App.css'

type Pagina = 'Visão geral' | 'Equipamentos' | 'Locações' | 'Viagens'

const paginas: Pagina[] = [
  'Visão geral',
  'Equipamentos',
  'Locações',
  'Viagens',
]

const indicadores = [
  { titulo: 'Equipamentos', valor: 24 },
  { titulo: 'Locações ativas', valor: 3 },
  { titulo: 'Viagens em andamento', valor: 8 },
  { titulo: 'Viagens finalizadas', valor: 142 },
]


const equipamentos = [
  { id: 1, codigo: 'CAM-001', nome: 'Caminhão 01', tipo: 'Transporte', status: 'ATIVO' },
  { id: 2, codigo: 'CAM-002', nome: 'Caminhão 02', tipo: 'Transporte', status: 'ATIVO' },
  { id: 3, codigo: 'EH-001', nome: 'Escavadeira 01', tipo: 'Carga', status: 'MANUTENCAO' },
  { id: 4, codigo: 'CAM-003', nome: 'Caminhão 03', tipo: 'Transporte', status: 'ATIVO' },
  { id: 5, codigo: 'EH-715', nome: 'Escavadeira 02', tipo: 'Carga', status: 'DESATIVADO' },
]


function App() {
  const [pagina, setPagina] = useState<Pagina>('Visão geral')

  const [busca, setBusca] = useState('')

  const equipamentosFiltrados = equipamentos.filter((equipamento) =>
    `${equipamento.codigo} ${equipamento.nome}`
      .toLowerCase()
      .includes(busca.trim().toLowerCase())
  )

  return (
    <div className="app">
      <header className="cabecalho">
        <h1>FleetControl</h1>
        <span>Painel Operacional</span>
      </header>

      <main className="conteudo">
        <nav className="navegacao" aria-label="Navegação principal">
          {paginas.map((item) => (
            <button
              key={item}
              type="button"
              className={pagina === item ? 'aba ativa' : 'aba'}
              onClick={() => setPagina(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <h2>{pagina}</h2>

        {pagina === 'Visão geral' ? (
          <>
            <p>Monitoramento operacional da frota</p>

            <section className="indicadores">
              {indicadores.map((item) => (
                <article className="indicador" key={item.titulo}>
                  <h3>{item.titulo}</h3>
                  <strong>{item.valor}</strong>
                </article>
              ))}
            </section>
          </>

        ) : pagina === 'Equipamentos' ? (
          <section>
            <input
              type="search"
              placeholder="Buscar por código ou nome..."
              className="campo-busca"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              aria-label="Buscar equipamentos"
            />

            <div className="tabela-container">
              <table className="tabela">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Equipamento</th>
                    <th>Tipo</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {equipamentosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="sem-resultados">
                        Nenhum equipamento encontrado.
                      </td>
                    </tr>
                     ) : (
                  equipamentosFiltrados.map((equipamento) => (
                      <tr key={equipamento.id}>
                        <td>{equipamento.codigo}</td>
                        <td>{equipamento.nome}</td>
                        <td>{equipamento.tipo}</td>
                        <td>{equipamento.status}</td>
                      </tr>
                       ))
                    )}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section className="indicador">
            <h3>Módulo {pagina}</h3>
            <p>Interface em desenvolvimento.</p>
          </section>
        )}


        <p className="aviso">
          Ambiente demonstrativo — dados fictícios
        </p>
      </main>
    </div>
  )
}

export default App

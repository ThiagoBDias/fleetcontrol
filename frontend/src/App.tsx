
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

function App() {
  const [pagina, setPagina] = useState<Pagina>('Visão geral')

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

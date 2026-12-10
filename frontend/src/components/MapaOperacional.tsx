type EquipamentoMapa = {
  id: number
  nome: string
  codigo: string
  top: string
  left: string
  status: 'ativo' | 'atencao' | 'parado'
}

const equipamentos: EquipamentoMapa[] = [
  { id: 1, nome: 'Caminhão 001', codigo: 'CAM-001', top: '22%', left: '28%', status: 'ativo' },
  { id: 2, nome: 'Escavadeira 01', codigo: 'ESC-001', top: '38%', left: '58%', status: 'atencao' },
  { id: 3, nome: 'Caminhão 002', codigo: 'CAM-002', top: '62%', left: '36%', status: 'ativo' },
  { id: 4, nome: 'Pá carregadeira', codigo: 'CAR-001', top: '72%', left: '70%', status: 'parado' },
]

function MapaOperacional() {
  return (
    <section className="mapa-card">
      <div className="mapa-card-topo">
        <div>
          <h3>Mapa operacional</h3>
          <p>Visualização demonstrativa da frente de operação</p>
        </div>

        <span className="mapa-badge">Demo</span>
      </div>

      <div className="mapa-area">
        <div className="mapa-grid" />

        <div className="zona zona-escavacao">Escavação</div>
        <div className="zona zona-britagem">Britagem</div>
        <div className="zona zona-estoque">Estoque</div>

        <div className="rota rota-1" />
        <div className="rota rota-2" />

        {equipamentos.map((equipamento) => (
          <div
            key={equipamento.id}
            className={`ponto ponto-${equipamento.status}`}
            style={{ top: equipamento.top, left: equipamento.left }}
            title={`${equipamento.codigo} - ${equipamento.nome}`}
          >
            <span>{equipamento.codigo}</span>
          </div>
        ))}
      </div>

      <div className="mapa-legenda">
        <div><span className="legenda cor-ativo" /> Ativo</div>
        <div><span className="legenda cor-atencao" /> Atenção</div>
        <div><span className="legenda cor-parado" /> Parado</div>
      </div>
    </section>
  )
}

export default MapaOperacional
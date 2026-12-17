import './MapaOperacional.css'

const equipamentos = [
  { codigo: 'CAM-001', x: 355, y: 134, estado: 'ativo', tipo: 'caminhao' },
  { codigo: 'CAM-002', x: 610, y: 166, estado: 'ativo', tipo: 'caminhao' },
  { codigo: 'CAM-003', x: 896, y: 142, estado: 'ativo', tipo: 'caminhao' },
  { codigo: 'CAR-001', x: 818, y: 263, estado: 'parado', tipo: 'caminhao' },
] as const

const cores = {
  ativo: '#41f1a5',
  atencao: '#ffd452',
  parado: '#ff6d81',
}

export default function MapaOperacional() {
  return (
    <section className="fc-map-card" aria-label="Mapa operacional demonstrativo">
      <header className="fc-map-header">
        <div className="fc-map-heading">
          <span className="fc-map-heading-icon" aria-hidden="true">▱</span>
          <div>
            <h3>Mapa operacional</h3>
            <p>Visualização demonstrativa do transporte entre frentes e destinos</p>
          </div>
        </div>
        <span className="fc-map-demo">DEMONSTRAÇÃO</span>
      </header>

      <div className="fc-map-viewport">
        <svg className="fc-map-svg" viewBox="0 0 1100 350" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Rota ilustrativa: escavação à esquerda, caminhões transportando material até a britagem à direita, com estoque como destino alternativo">
          <defs>
            <pattern id="fc-grid" width="35" height="35" patternUnits="userSpaceOnUse">
              <path d="M 35 0 L 0 0 0 35" fill="none" stroke="#2c5268" strokeWidth="0.65" opacity="0.48" />
            </pattern>
            <linearGradient id="fc-ground" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#052a37" />
              <stop offset="65%" stopColor="#061a2d" />
              <stop offset="100%" stopColor="#102a46" />
            </linearGradient>
            <linearGradient id="fc-main-route" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#28e0a5" />
              <stop offset="55%" stopColor="#1bf0df" />
              <stop offset="100%" stopColor="#38b6ff" />
            </linearGradient>
            <filter id="fc-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <marker id="fc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 Z" fill="#27e7e0" />
            </marker>
          </defs>

          <rect width="1100" height="350" fill="url(#fc-ground)" />
          <rect width="1100" height="350" fill="url(#fc-grid)" />
          <g fill="none" stroke="#0c6e8d" opacity="0.34" strokeWidth="1.3">
            <path d="M-25 54 Q65 8 178 37 T375 17" /><path d="M-20 68 Q65 22 175 51 T370 33" />
            <path d="M-20 82 Q65 36 174 65 T363 48" /><path d="M-20 285 Q55 240 150 291 T340 288 T510 329" />
            <path d="M-20 303 Q55 257 150 307 T340 305 T510 345" />
            <path d="M770 30 Q910 -8 1100 47" /><path d="M788 45 Q910 8 1100 65" />
            <path d="M780 300 Q925 245 1115 306" /><path d="M780 317 Q925 265 1115 326" />
          </g>

          {/* Área de carregamento: escavação */}
          <path d="M30 114 L82 59 L191 38 L275 52 L315 88 L278 170 L218 199 L117 193 L38 161 Z" fill="#16a374" fillOpacity="0.16" stroke="#31e8a4" strokeWidth="2" />
          <path d="M66 123 Q102 68 186 72 Q264 69 274 109 Q270 151 199 169 Q118 183 74 145" fill="none" stroke="#26d49e" strokeOpacity="0.55" strokeWidth="4" />
          <path d="M97 126 Q127 94 179 97 Q231 96 237 123 Q210 152 155 152 Q110 153 97 126" fill="none" stroke="#21c99b" strokeOpacity="0.48" strokeWidth="4" />
          <path d="M135 128 Q161 107 197 122 Q181 139 149 137" fill="none" stroke="#1bb38c" strokeOpacity="0.5" strokeWidth="3" />

          {/* Britagem / destino */}
          <path d="M871 75 L939 47 L1049 56 L1080 104 L1031 172 L927 185 L849 148 L824 116 Z" fill="#277fdd" fillOpacity="0.14" stroke="#2b9fff" strokeWidth="2" />
          <g fill="#3573a7" opacity="0.84" stroke="#76baf7" strokeWidth="1.6">
            <path d="M937 110 L979 91 L1021 108 L977 128 Z" /><path d="M937 110 L937 145 L977 164 L977 128 Z" fill="#164a75" /><path d="M977 128 L1021 108 L1021 144 L977 164 Z" fill="#246391" />
            <path d="M897 155 L936 132 L967 157 Z" fill="#377fb6" />
            <path d="M1013 162 L1045 139 L1071 165 Z" fill="#377fb6" />
          </g>
          <path d="M946 114 L1024 151" stroke="#84cafa" strokeWidth="5" /><path d="M946 114 L1024 151" stroke="#0e3c5b" strokeWidth="2" strokeDasharray="7 7" />

          {/* Pilha/estoque */}
          <path d="M401 266 L485 230 L630 222 L726 268 L692 326 L466 334 Z" fill="#dcb32c" fillOpacity="0.12" stroke="#ffd43b" strokeWidth="1.8" />
          <path d="M466 302 L504 264 L545 303 Z M557 312 L594 270 L637 313 Z M649 307 L674 274 L700 307 Z" fill="#b79b49" stroke="#f9d966" strokeWidth="1.2" />

          {/* Caminho principal: escavação → britagem */}
          <path d="M230 132 C360 126 430 160 552 165 S750 150 853 148 S906 137 929 136" fill="none" stroke="#00e8db" strokeOpacity="0.24" strokeWidth="13" filter="url(#fc-glow)" />
          <path d="M230 132 C360 126 430 160 552 165 S750 150 853 148 S906 137 929 136" fill="none" stroke="url(#fc-main-route)" strokeWidth="4.5" strokeLinecap="round" markerMid="url(#fc-arrow)" />
          {/* Rota secundária: acesso ao estoque */}
          <path d="M758 153 Q808 188 768 231 Q735 264 700 273" stroke="#e1bc54" strokeWidth="2.4" strokeDasharray="7 6" fill="none" opacity="0.8" />
          <circle cx="230" cy="132" r="6" fill="#41f1a5" filter="url(#fc-glow)" />
          <circle cx="929" cy="136" r="6" fill="#39c5ff" filter="url(#fc-glow)" />

          {/* Etiquetas das áreas */}
          <g className="fc-map-svg-label"><rect x="89" y="62" width="139" height="35" rx="9" fill="#084937" stroke="#3cf6a8" /><text x="159" y="85" textAnchor="middle">⚒  Escavação</text></g>
          <g className="fc-map-svg-label"><rect x="924" y="63" width="145" height="35" rx="9" fill="#103c6b" stroke="#5caaff" /><text x="996" y="85" textAnchor="middle">▰  Britagem</text></g>
          <g className="fc-map-svg-label"><rect x="508" y="265" width="122" height="35" rx="9" fill="#53440c" stroke="#f9d452" /><text x="569" y="288" textAnchor="middle">▲  Estoque</text></g>

          {/* Equipamentos alinhados à rota física */}
          {equipamentos.map((e) => {
            const cor = cores[e.estado]
            return (
              <g key={e.codigo}>
                <circle cx={e.x} cy={e.y} r="5" fill={cor} filter="url(#fc-glow)" />
                <path d={`M ${e.x} ${e.y - 8} V ${e.y - 29}`} stroke={cor} strokeWidth="1.5" />
                <rect x={e.x - 46} y={e.y - 59} width="92" height="30" rx="12" fill="#071d2b" stroke={cor} strokeWidth="1.6" />
                <text x={e.x} y={e.y - 39} textAnchor="middle" className="fc-map-svg-equipment">{e.codigo}</text>
              </g>
            )
          })}
          <g className="fc-map-svg-caption"><text x="26" y="340">MAPA ILUSTRATIVO • POSIÇÕES E ROTAS FICTÍCIAS</text></g>
        </svg>
      </div>
      <div className="fc-map-legend" aria-label="Legenda dos equipamentos">
        <span><i className="fc-dot fc-dot-active" /> Ativo</span>
        <span><i className="fc-dot fc-dot-warning" /> Atenção</span>
        <span><i className="fc-dot fc-dot-stopped" /> Parado</span>
        <span className="fc-map-legend-route">Rota principal: Escavação → Britagem</span>
      </div>
    </section>
  )
}

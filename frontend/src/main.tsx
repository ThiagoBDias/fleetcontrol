import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import AppDemo from './AppDemo.tsx'

// "vite build --mode demo" gera a versão estática pública.
const PaginaInicial = import.meta.env.MODE === 'demo' ? AppDemo : App

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PaginaInicial />
  </StrictMode>,
)

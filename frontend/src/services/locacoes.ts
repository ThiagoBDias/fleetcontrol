import { consultarApi } from './api'

export type LocacaoApi = {
  id: number
  minaId: number
  codigo: string
  origemPoligonoId: number
  destinoPoligonoId: number
  inicio: string
  fim: string | null
  status: string
  criadoEm: string
}

export function buscarLocacoes(token: string): Promise<LocacaoApi[]> {
  return consultarApi<LocacaoApi>('/api/locacoes', token)
}

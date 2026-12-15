import { consultarApi } from './api'

export type EquipamentoApi = {
  id: number
  minaId: number
  modeloId: number
  codigo: string
  nome: string
  status: string
  possuiBalanca: boolean
  bloqueado: boolean
  criadoEm: string
}

export function buscarEquipamentos(token: string): Promise<EquipamentoApi[]> {
  return consultarApi<EquipamentoApi>('/api/equipamentos', token)
}

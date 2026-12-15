
import { consultarApi } from './api'

export type ViagemApi = {
  id: number
  codigo: string
  locacaoId: number
  alocacaoEquipamentoId: number
  origemPoligonoId: number
  destinoPoligonoId: number
  litologiaId: number | null
  equipamentoCargaId: number | null
  massa: number | null
  inicio: string
  fim: string | null
  status: string
  criadoEm: string
}

export async function buscarViagens(
  token: string
): Promise<ViagemApi[]> {
 return consultarApi<ViagemApi>('/api/viagens', token)
}

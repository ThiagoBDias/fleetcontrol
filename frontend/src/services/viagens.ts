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

export async function buscarViagens(): Promise<ViagemApi[]> {
  const resposta = await fetch('/api/viagens')
  if (!resposta.ok) {
    throw new Error(`Erro ao consultar viagens: HTTP ${resposta.status}`)
  }

  const dados: unknown = await resposta.json()
  if (!Array.isArray(dados)) {
    throw new Error('Formato inesperado da API de viagens')
  }
  return dados as ViagemApi[]
}

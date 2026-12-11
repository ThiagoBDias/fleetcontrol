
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

export async function buscarEquipamentos(): Promise<EquipamentoApi[]> {
  const resposta = await fetch('/api/equipamentos')

  if (!resposta.ok) {
    throw new Error(
      `Erro ao consultar equipamentos: HTTP ${resposta.status}`
    )
  }

  const dados: unknown = await resposta.json()

  if (!Array.isArray(dados)) {
    throw new Error('Formato de resposta inesperado da API')
  }

  return dados as EquipamentoApi[]
}

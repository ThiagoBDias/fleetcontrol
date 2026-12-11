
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

type RespostaEquipamentos = {
  value: EquipamentoApi[]
  count: number
}

const API_URL = 'http://localhost:5246'

export async function buscarEquipamentos(): Promise<EquipamentoApi[]> {
  const resposta = await fetch(`${API_URL}/api/equipamentos`)

  if (!resposta.ok) {
    throw new Error(`Erro ao consultar equipamentos: HTTP ${resposta.status}`)
  }

  const dados: RespostaEquipamentos = await resposta.json()

  return dados.value
}

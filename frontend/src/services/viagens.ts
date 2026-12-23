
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

// Consulta as viagens existentes
export async function buscarViagens(
  token: string
): Promise<ViagemApi[]> {
  return consultarApi<ViagemApi>('/api/viagens', token)
}

// Dados necessários para criar uma viagem
export type CriarViagemRequest = {
  locacaoId: number
  alocacaoEquipamentoId: number
  origemPoligonoId: number
  destinoPoligonoId: number
  litologiaId: number | null
  equipamentoCargaId: number | null
  massa: number | null
  inicio: string
}

// Cria uma viagem utilizando a API autenticada
export async function criarViagem(
  token: string,
  dados: CriarViagemRequest
): Promise<ViagemApi> {
  const resposta = await fetch('/api/viagens', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(dados),
  })

  if (resposta.status === 401) {
    throw new Error('Sessão expirada. Faça login novamente.')
  }

  if (resposta.status === 403) {
    throw new Error('Sem permissão para criar viagens.')
  }

  if (!resposta.ok) {
  const detalhes = await resposta.text()

  throw new Error(
    `Erro ao criar viagem (HTTP ${resposta.status}): ${detalhes}`
  )
}

  return (await resposta.json()) as ViagemApi
}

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

export async function buscarViagens(token: string): Promise<ViagemApi[]> {
  return consultarApi<ViagemApi>('/api/viagens', token)
}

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

async function tratarFalha(resposta: Response): Promise<never> {
  if (resposta.status === 401) throw new Error('Sessão expirada. Faça login novamente.')
  if (resposta.status === 403) throw new Error('Sem permissão para realizar esta operação.')
  const texto = await resposta.text()
  let mensagem = `HTTP ${resposta.status}`
  try {
    const dados = JSON.parse(texto) as { detail?: string; title?: string; message?: string; errors?: Record<string, string[]> }
    mensagem = dados.detail || dados.message || dados.title || mensagem
    if (dados.errors) mensagem += ': ' + Object.values(dados.errors).flat().join(' ')
  } catch { if (texto) mensagem += ': ' + texto.slice(0, 300) }
  throw new Error(mensagem)
}

export async function criarViagem(token: string, dados: CriarViagemRequest): Promise<ViagemApi> {
  const resposta = await fetch('/api/viagens', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(dados),
  })
  if (!resposta.ok) return tratarFalha(resposta)
  return (await resposta.json()) as ViagemApi
}

export type EditarViagemRequest = { massa: number | null; litologiaId: number | null }

export async function editarViagem(token: string, id: number, dados: EditarViagemRequest): Promise<ViagemApi> {
  const resposta = await fetch(`/api/viagens/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(dados),
  })
  if (!resposta.ok) return tratarFalha(resposta)
  return (await resposta.json()) as ViagemApi
}


export type CancelarViagemRequest = {
  justificativa: string
}

export async function cancelarViagem(
  token: string,
  id: number,
  dados: CancelarViagemRequest
): Promise<ViagemApi> {
  const resposta = await fetch(
    `/api/viagens/${id}/cancelar`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(dados),
    }
  )

  if (!resposta.ok) {
    return tratarFalha(resposta)
  }

  return (await resposta.json()) as ViagemApi
}


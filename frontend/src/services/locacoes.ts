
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

export async function buscarLocacoes(): Promise<LocacaoApi[]> {
  const resposta = await fetch('/api/locacoes')

  if (!resposta.ok) {
    throw new Error(
      `Erro ao consultar locações: HTTP ${resposta.status}`
    )
  }

  const dados: unknown = await resposta.json()

  if (!Array.isArray(dados)) {
    throw new Error('Formato inesperado da API de locações')
  }

  return dados as LocacaoApi[]
}

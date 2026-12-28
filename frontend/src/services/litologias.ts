
export type LitologiaApi = {
  id: number
  minaId: number
  materialId: number
  nome: string
  tipo: string | null
  ativo: boolean
  criadoEm: string
}

export async function buscarLitologias(
  token: string
): Promise<LitologiaApi[]> {
  const resposta = await fetch('/api/litologias', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!resposta.ok) {
    throw new Error(
      `Falha ao consultar litologias (HTTP ${resposta.status}).`
    )
  }

  return (await resposta.json()) as LitologiaApi[]
}

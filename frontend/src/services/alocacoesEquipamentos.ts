
export type AlocacaoEquipamentoApi = {
  id: number
  locacaoId: number
  equipamentoId: number
  funcao: string
  inicio: string
  fim: string | null
  motivoSaida: string | null
  criadoEm: string
}

export async function buscarAlocacoesEquipamentos(
  token: string
): Promise<AlocacaoEquipamentoApi[]> {
  const resposta = await fetch('/api/alocacoes-equipamentos', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!resposta.ok) {
    throw new Error(
      `Não foi possível consultar alocações (HTTP ${resposta.status}).`
    )
  }

  return (await resposta.json()) as AlocacaoEquipamentoApi[]
}

export function filtrarAlocacoesValidas(
  alocacoes: AlocacaoEquipamentoApi[],
  locacaoId: number,
  inicioViagem: string
): AlocacaoEquipamentoApi[] {
  const instante = new Date(inicioViagem).getTime()

  if (!Number.isFinite(instante)) return []

  return alocacoes.filter(alocacao => {
    const inicio = new Date(alocacao.inicio).getTime()
    const fim = alocacao.fim
      ? new Date(alocacao.fim).getTime()
      : null

    return (
      alocacao.locacaoId === locacaoId &&
      Number.isFinite(inicio) &&
      inicio <= instante &&
      (fim === null || (Number.isFinite(fim) && fim >= instante))
    )
  })
}

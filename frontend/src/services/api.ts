export class ApiUnauthorizedError extends Error {
  constructor() {
    super('Sessão expirada ou não autorizada.')
    this.name = 'ApiUnauthorizedError'
  }
}

export async function consultarApi<T>(endpoint: string, token: string): Promise<T[]> {
  const resposta = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  })
  if (resposta.status === 401 || resposta.status === 403) {
    throw new ApiUnauthorizedError()
  }
  if (!resposta.ok) throw new Error(`Erro HTTP ${resposta.status} em ${endpoint}`)
  const dados: unknown = await resposta.json()
  if (!Array.isArray(dados)) throw new Error(`Formato inesperado da API: ${endpoint}`)
  return dados as T[]
}

export type LoginResponse = {
  accessToken: string
  tokenType: string
  expiresAt: string
}

export async function realizarLogin(username: string, password: string): Promise<LoginResponse> {
  const resposta = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
    cache: 'no-store',
  })
  if (resposta.status === 401) throw new Error('Usuário ou senha inválidos.')
  if (resposta.status === 429) throw new Error('Muitas tentativas. Tente novamente mais tarde.')
  if (!resposta.ok) throw new Error(`Falha no login: HTTP ${resposta.status}`)
  return resposta.json() as Promise<LoginResponse>
}

import { decodeJwtPayload, toUser } from './userMapper'

function fakeJwt(payload: object) {
  const base64url = (value: string) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(value)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
  return `${base64url('{"alg":"HS256"}')}.${base64url(JSON.stringify(payload))}.assinatura`
}

describe('decodeJwtPayload', () => {
  it('lê o payload com acentos e base64url', () => {
    const token = fakeJwt({ sub: '1', user_metadata: { full_name: 'João Conceição' } })

    expect(decodeJwtPayload(token)).toEqual({ sub: '1', user_metadata: { full_name: 'João Conceição' } })
  })

  it('devolve null para token malformado', () => {
    expect(decodeJwtPayload('nao-e-jwt')).toBeNull()
  })
})

describe('toUser', () => {
  const claims = {
    sub: 'u1',
    email: 'ana@apparenza.com.br',
    user_role: 'admin',
    user_metadata: { full_name: 'Ana Souza' },
  }

  it('converte as claims em usuário', () => {
    expect(toUser(claims)).toEqual({ id: 'u1', email: 'ana@apparenza.com.br', name: 'Ana Souza', role: 'admin' })
  })

  it('usa o início do e-mail quando não há nome', () => {
    expect(toUser({ ...claims, user_metadata: {} })?.name).toBe('ana')
  })

  it('devolve null sem papel válido', () => {
    expect(toUser({ ...claims, user_role: null })).toBeNull()
    expect(toUser({ ...claims, user_role: 'gerente' })).toBeNull()
  })

  it('devolve null sem sub', () => {
    expect(toUser({ ...claims, sub: undefined })).toBeNull()
  })
})

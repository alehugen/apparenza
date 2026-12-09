import { AuthApiError, AuthRetryableFetchError, type SupabaseClient } from '@supabase/supabase-js'
import { err, ok } from '@/shared/domain/result'
import { createSupabaseAuthRepository } from './supabaseAuthRepository'

function fakeJwt(payload: object) {
  return `x.${btoa(JSON.stringify(payload)).replace(/=+$/, '')}.y`
}

const claims = { sub: 'u1', email: 'ana@apparenza.com.br', user_role: 'operacional', user_metadata: { full_name: 'Ana' } }
const user = { id: 'u1', email: 'ana@apparenza.com.br', name: 'Ana', role: 'operacional' }
const credentials = { email: 'ana@apparenza.com.br', password: 'segredo' }

function fakeAuth(overrides: Record<string, unknown> = {}) {
  const auth = {
    signInWithPassword: vi.fn(async () => ({ data: { session: { access_token: fakeJwt(claims) } }, error: null })),
    signOut: vi.fn(async () => ({ error: null })),
    getClaims: vi.fn(async () => ({ data: { claims }, error: null })),
    onAuthStateChange: vi.fn(),
    ...overrides,
  }
  return { auth, repo: createSupabaseAuthRepository(auth as unknown as SupabaseClient['auth']) }
}

describe('supabaseAuthRepository', () => {
  describe('signIn', () => {
    it('entra e lê o usuário do token', async () => {
      const { auth, repo } = fakeAuth()

      expect(await repo.signIn(credentials)).toEqual(ok(user))
      expect(auth.signInWithPassword).toHaveBeenCalledWith(credentials)
    })

    it('traduz credenciais inválidas', async () => {
      const error = new AuthApiError('Invalid login credentials', 400, 'invalid_credentials')
      const { repo } = fakeAuth({ signInWithPassword: vi.fn(async () => ({ data: { session: null }, error })) })

      expect(await repo.signIn(credentials)).toEqual(err('invalid-credentials'))
    })

    it('traduz falha de rede', async () => {
      const error = new AuthRetryableFetchError('Failed to fetch', 0)
      const { repo } = fakeAuth({ signInWithPassword: vi.fn(async () => ({ data: { session: null }, error })) })

      expect(await repo.signIn(credentials)).toEqual(err('network'))
    })

    it('encerra a sessão de quem não tem papel', async () => {
      const session = { access_token: fakeJwt({ ...claims, user_role: null }) }
      const { auth, repo } = fakeAuth({ signInWithPassword: vi.fn(async () => ({ data: { session }, error: null })) })

      expect(await repo.signIn(credentials)).toEqual(err('missing-role'))
      expect(auth.signOut).toHaveBeenCalled()
    })
  })

  it('signOut encerra a sessão', async () => {
    const { auth, repo } = fakeAuth()

    await repo.signOut()

    expect(auth.signOut).toHaveBeenCalled()
  })

  describe('currentUser', () => {
    it('lê o usuário das claims verificadas', async () => {
      const { repo } = fakeAuth()

      expect(await repo.currentUser()).toEqual(user)
    })

    it('devolve null sem sessão', async () => {
      const { repo } = fakeAuth({ getClaims: vi.fn(async () => ({ data: null, error: null })) })

      expect(await repo.currentUser()).toBeNull()
    })
  })

  it('onUserChange avisa login e logout e permite cancelar', () => {
    const unsubscribe = vi.fn()
    let callback: (event: string, session: unknown) => void = () => {}
    const { repo } = fakeAuth({
      onAuthStateChange: vi.fn((cb) => {
        callback = cb
        return { data: { subscription: { unsubscribe } } }
      }),
    })
    const listener = vi.fn()

    const stop = repo.onUserChange(listener)
    callback('SIGNED_IN', { access_token: fakeJwt(claims) })
    callback('SIGNED_OUT', null)
    stop()

    expect(listener.mock.calls).toEqual([[user], [null]])
    expect(unsubscribe).toHaveBeenCalled()
  })
})

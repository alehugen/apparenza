import { createPinia, setActivePinia } from 'pinia'
import { err, ok } from '@/shared/domain/result'
import type { AuthRepository } from '../../domain/authRepository'
import type { User } from '../../domain/user'
import { createAuthStore } from './authStore'

const ana: User = { id: '1', email: 'ana@apparenza.com.br', name: 'Ana', role: 'operacional' }

function setup(overrides: Partial<AuthRepository> = {}) {
  let emit: (user: User | null) => void = () => {}
  const repo: AuthRepository = {
    signIn: vi.fn(async () => ok(ana)),
    signOut: vi.fn(async () => {}),
    currentUser: vi.fn(async () => null),
    onUserChange: vi.fn((listener) => {
      emit = listener
      return () => {}
    }),
    ...overrides,
  }
  setActivePinia(createPinia())
  const store = createAuthStore(repo)()
  return { store, repo, emit: (user: User | null) => emit(user) }
}

describe('authStore', () => {
  it('init carrega a sessão atual uma única vez e passa a ouvir mudanças', async () => {
    const { store, repo, emit } = setup({ currentUser: vi.fn(async () => ana) })

    await Promise.all([store.init(), store.init()])

    expect(store.user).toEqual(ana)
    expect(store.ready).toBe(true)
    expect(repo.currentUser).toHaveBeenCalledTimes(1)

    emit(null)
    expect(store.isAuthenticated).toBe(false)
  })

  it('init termina mesmo se a sessão falhar ao carregar', async () => {
    const { store } = setup({ currentUser: vi.fn(async () => Promise.reject(new Error('offline'))) })

    await store.init()

    expect(store.ready).toBe(true)
    expect(store.user).toBeNull()
  })

  it('login com sucesso guarda o usuário', async () => {
    const { store } = setup()

    expect(await store.login({ email: 'ana@apparenza.com.br', password: 'segredo' })).toBe(true)
    expect(store.user).toEqual(ana)
    expect(store.error).toBeNull()
    expect(store.submitting).toBe(false)
  })

  it('login com falha expõe a mensagem de erro', async () => {
    const { store } = setup({ signIn: vi.fn(async () => err('invalid-credentials' as const)) })

    expect(await store.login({ email: 'ana@apparenza.com.br', password: 'errada' })).toBe(false)
    expect(store.error).toBe('E-mail ou senha incorretos.')
    expect(store.user).toBeNull()
  })

  it('logout limpa o usuário', async () => {
    const { store, repo } = setup({ currentUser: vi.fn(async () => ana) })
    await store.init()

    await store.logout()

    expect(repo.signOut).toHaveBeenCalled()
    expect(store.user).toBeNull()
  })

  it('can verifica o papel do usuário', async () => {
    const { store } = setup({ currentUser: vi.fn(async () => ana) })
    await store.init()

    expect(store.can()).toBe(true)
    expect(store.can(['admin'])).toBe(false)
  })
})

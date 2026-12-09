import { err } from '@/shared/domain/result'
import { createDemoAuthRepository, DEMO_ACCOUNTS } from './demoAuthRepository'

const admin = DEMO_ACCOUNTS[0]!

describe('demoAuthRepository', () => {
  beforeEach(() => localStorage.clear())

  it('tem uma conta de cada papel', () => {
    expect(DEMO_ACCOUNTS.map((a) => a.role)).toEqual(['admin', 'operacional'])
  })

  it('entra com a conta de demonstração e avisa os ouvintes', async () => {
    const repo = createDemoAuthRepository()
    const listener = vi.fn()
    repo.onUserChange(listener)

    const result = await repo.signIn({ email: admin.email, password: admin.password })

    expect(result.ok && result.value.role).toBe('admin')
    expect(listener).toHaveBeenCalledWith(expect.objectContaining({ email: admin.email }))
    expect(await repo.currentUser()).toEqual(expect.objectContaining({ role: 'admin' }))
  })

  it('recusa senha errada', async () => {
    const repo = createDemoAuthRepository()

    expect(await repo.signIn({ email: admin.email, password: 'errada' })).toEqual(err('invalid-credentials'))
  })

  it('mantém a sessão ao recarregar e encerra no signOut', async () => {
    await createDemoAuthRepository().signIn({ email: admin.email, password: admin.password })
    const reloaded = createDemoAuthRepository()
    const listener = vi.fn()
    reloaded.onUserChange(listener)

    expect(await reloaded.currentUser()).not.toBeNull()

    await reloaded.signOut()

    expect(await reloaded.currentUser()).toBeNull()
    expect(listener).toHaveBeenCalledWith(null)
  })
})

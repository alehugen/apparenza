import { err, ok } from '@/shared/domain/result'
import type { AuthRepository } from '../domain/authRepository'
import type { User } from '../domain/user'
import { signIn } from './signIn'

const user: User = { id: '1', email: 'ana@apparenza.com.br', name: 'Ana', role: 'operacional' }

function fakeRepository(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    signIn: vi.fn(async () => ok(user)),
    signOut: vi.fn(async () => {}),
    currentUser: vi.fn(async () => null),
    onUserChange: vi.fn(() => () => {}),
    ...overrides,
  }
}

describe('signIn', () => {
  it('valida e envia as credenciais normalizadas', async () => {
    const repo = fakeRepository()

    const result = await signIn(repo, { email: ' ANA@apparenza.com.br', password: 'segredo' })

    expect(result).toEqual(ok(user))
    expect(repo.signIn).toHaveBeenCalledWith({ email: 'ana@apparenza.com.br', password: 'segredo' })
  })

  it('não chama o repositório com credenciais inválidas', async () => {
    const repo = fakeRepository()

    const result = await signIn(repo, { email: 'ana', password: 'segredo' })

    expect(result).toEqual(err('invalid-email'))
    expect(repo.signIn).not.toHaveBeenCalled()
  })

  it('repassa o erro do repositório', async () => {
    const repo = fakeRepository({ signIn: vi.fn(async () => err('invalid-credentials' as const)) })

    expect(await signIn(repo, { email: 'ana@apparenza.com.br', password: 'errada' })).toEqual(err('invalid-credentials'))
  })
})

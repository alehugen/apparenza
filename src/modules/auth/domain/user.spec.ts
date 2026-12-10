import { canAccess, initialsOf, isRole, type User } from './user'

const operacional: User = { id: '1', email: 'op@apparenza.com.br', name: 'Op', role: 'operacional' }
const admin: User = { ...operacional, id: '2', role: 'admin' }

describe('isRole', () => {
  it('aceita só os papéis conhecidos', () => {
    expect(isRole('admin')).toBe(true)
    expect(isRole('operacional')).toBe(true)
    expect(isRole('gerente')).toBe(false)
    expect(isRole(undefined)).toBe(false)
  })
})

describe('canAccess', () => {
  it('nega quando não há usuário', () => {
    expect(canAccess(null)).toBe(false)
  })

  it('libera qualquer usuário quando a rota não exige papel', () => {
    expect(canAccess(operacional)).toBe(true)
    expect(canAccess(operacional, [])).toBe(true)
  })

  it('libera só os papéis exigidos', () => {
    expect(canAccess(operacional, ['operacional'])).toBe(true)
    expect(canAccess(operacional, ['admin'])).toBe(false)
  })

  it('admin acessa tudo', () => {
    expect(canAccess(admin, ['operacional'])).toBe(true)
  })
})

describe('initialsOf', () => {
  it('usa as duas primeiras palavras do nome', () => {
    expect(initialsOf('ana maria souza')).toBe('AM')
    expect(initialsOf('  Bia  ')).toBe('B')
    expect(initialsOf('')).toBe('')
  })
})

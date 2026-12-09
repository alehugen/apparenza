import type { User } from '../domain/user'
import { resolveAccess, safeRedirect } from './authGuard'

const operacional: User = { id: '1', email: 'op@apparenza.com.br', name: 'Op', role: 'operacional' }

describe('resolveAccess', () => {
  it('rota pública é sempre liberada', () => {
    expect(resolveAccess({ public: true }, null, '/sobre')).toBe(true)
  })

  it('sem sessão manda para o login guardando o destino', () => {
    expect(resolveAccess({}, null, '/financeiro?mes=11')).toEqual({
      name: 'login',
      query: { redirect: '/financeiro?mes=11' },
    })
  })

  it('tela de login com sessão volta para o início', () => {
    expect(resolveAccess({ guestOnly: true }, operacional, '/login')).toEqual({ name: 'home' })
  })

  it('tela de login sem sessão é liberada', () => {
    expect(resolveAccess({ guestOnly: true }, null, '/login')).toBe(true)
  })

  it('papel sem permissão volta para o início', () => {
    expect(resolveAccess({ roles: ['admin'] }, operacional, '/usuarios')).toEqual({ name: 'home' })
  })

  it('papel permitido é liberado', () => {
    expect(resolveAccess({ roles: ['operacional'] }, operacional, '/estoque')).toBe(true)
  })
})

describe('safeRedirect', () => {
  it('aceita só caminhos internos', () => {
    expect(safeRedirect('/financeiro?mes=11')).toBe('/financeiro?mes=11')
    expect(safeRedirect('//evil.com')).toBeNull()
    expect(safeRedirect('/\\evil.com')).toBeNull()
    expect(safeRedirect('https://evil.com')).toBeNull()
    expect(safeRedirect(['/a'])).toBeNull()
    expect(safeRedirect(undefined)).toBeNull()
  })
})

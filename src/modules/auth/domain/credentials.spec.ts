import { validateCredentials } from './credentials'

describe('validateCredentials', () => {
  it('normaliza o e-mail', () => {
    expect(validateCredentials({ email: '  Ana@Apparenza.com.br ', password: 'segredo' })).toEqual({
      ok: true,
      value: { email: 'ana@apparenza.com.br', password: 'segredo' },
    })
  })

  it('rejeita e-mail inválido', () => {
    expect(validateCredentials({ email: 'ana', password: 'segredo' })).toEqual({ ok: false, error: 'invalid-email' })
  })

  it('rejeita senha vazia', () => {
    expect(validateCredentials({ email: 'ana@apparenza.com.br', password: '' })).toEqual({
      ok: false,
      error: 'empty-password',
    })
  })
})

import { err, ok } from './result'

describe('Result', () => {
  it('ok carrega o valor', () => {
    expect(ok(42)).toEqual({ ok: true, value: 42 })
  })

  it('err carrega o erro', () => {
    expect(err('falhou')).toEqual({ ok: false, error: 'falhou' })
  })
})

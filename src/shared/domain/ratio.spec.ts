import { change, ratio } from './ratio'

describe('ratio', () => {
  it('divide e não existe sem todo', () => {
    expect(ratio(1, 4)).toBe(0.25)
    expect(ratio(1, 0)).toBeNull()
  })
})

describe('change', () => {
  it('calcula a variação relativa', () => {
    expect(change(110, 100)).toBeCloseTo(0.1)
    expect(change(90, 100)).toBeCloseTo(-0.1)
  })

  it('não existe sem valor atual ou sem base de comparação', () => {
    expect(change(110, 0)).toBeNull()
    expect(change(110, null)).toBeNull()
    expect(change(110, undefined)).toBeNull()
    expect(change(null, 100)).toBeNull()
  })
})

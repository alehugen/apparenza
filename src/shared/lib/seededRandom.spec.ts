import { seededRandom } from './seededRandom'

describe('seededRandom', () => {
  it('repete a sequência para a mesma semente e muda com outra', () => {
    const a = seededRandom(42)
    const b = seededRandom(42)
    const c = seededRandom(43)
    const take = (next: () => number) => Array.from({ length: 5 }, next)

    const first = take(a)
    expect(take(b)).toEqual(first)
    expect(take(c)).not.toEqual(first)
    expect(first.every((value) => value >= 0 && value < 1)).toBe(true)
  })
})

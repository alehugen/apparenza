import { comparePeriods, daysOf, nextPeriod, periodKey, periodOf, previousPeriod } from './period'

describe('period', () => {
  it('cria o período a partir de uma data', () => {
    expect(periodOf(new Date(2026, 11, 9))).toEqual({ year: 2026, month: 12 })
  })

  it('anda para trás e para frente virando o ano', () => {
    expect(previousPeriod({ year: 2026, month: 1 })).toEqual({ year: 2025, month: 12 })
    expect(nextPeriod({ year: 2026, month: 12 })).toEqual({ year: 2027, month: 1 })
  })

  it('compara períodos', () => {
    expect(comparePeriods({ year: 2026, month: 11 }, { year: 2026, month: 12 })).toBeLessThan(0)
    expect(comparePeriods({ year: 2027, month: 1 }, { year: 2026, month: 12 })).toBeGreaterThan(0)
    expect(comparePeriods({ year: 2026, month: 5 }, { year: 2026, month: 5 })).toBe(0)
  })

  it('gera a chave e os dias do mês', () => {
    expect(periodKey({ year: 2026, month: 2 })).toBe('2026-02')
    const days = daysOf({ year: 2026, month: 2 })
    expect(days).toHaveLength(28)
    expect(days[0]).toBe('2026-02-01')
    expect(days.at(-1)).toBe('2026-02-28')
  })
})

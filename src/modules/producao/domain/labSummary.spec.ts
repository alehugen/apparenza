import type { ProductionRecord, Sector } from './production'
import { dailyFormulas, sectorLoads, summarizeProduction } from './labSummary'

const sectors: Sector[] = [
  { id: 'capsulas', name: 'Cápsulas', dailyCapacity: 100 },
  { id: 'cremes', name: 'Semissólidos', dailyCapacity: 50 },
]
const records: ProductionRecord[] = [
  { date: '2026-11-02', sectorId: 'capsulas', formulas: 80 },
  { date: '2026-11-02', sectorId: 'cremes', formulas: 40 },
  { date: '2026-11-03', sectorId: 'capsulas', formulas: 100 },
  { date: '2026-11-03', sectorId: 'cremes', formulas: 20 },
]

describe('summarizeProduction', () => {
  it('soma as fórmulas e mede a utilização da capacidade nos dias úteis', () => {
    const summary = summarizeProduction(records, sectors)

    expect(summary).toMatchObject({
      formulas: 240,
      workingDays: 2,
      averagePerDay: 120,
      capacityPerDay: 150,
      // Os dois dias somam 120: no empate, o pico é o primeiro dia.
      peak: { date: '2026-11-02', formulas: 120 },
    })
    expect(summary.utilization).toBeCloseTo(0.8)
  })

  it('sem produção não divide por zero', () => {
    expect(summarizeProduction([], sectors)).toMatchObject({ formulas: 0, averagePerDay: null, utilization: null, peak: null })
  })
})

describe('sectorLoads', () => {
  it('mostra a carga de cada setor na ordem cadastrada', () => {
    expect(sectorLoads(records, sectors)).toEqual([
      { sector: sectors[0], formulas: 180, averagePerDay: 90, utilization: 0.9 },
      { sector: sectors[1], formulas: 60, averagePerDay: 30, utilization: 0.6 },
    ])
  })
})

describe('dailyFormulas', () => {
  it('cria um ponto por dia do mês', () => {
    const days = dailyFormulas(records, { year: 2026, month: 11 })

    expect(days).toHaveLength(30)
    expect(days[1]).toEqual({ date: '2026-11-02', formulas: 120 })
    expect(days[0]).toEqual({ date: '2026-11-01', formulas: 0 })
  })
})

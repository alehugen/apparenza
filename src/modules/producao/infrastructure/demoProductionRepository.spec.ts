import { getStockPosition } from '../application/production'
import type { ProductionRecord } from '../domain/production'
import { createDemoProductionRepository } from './demoProductionRepository'

const repo = createDemoProductionRepository({ today: () => new Date(2026, 11, 9), delayMs: 0 })

async function production(from: string, to: string): Promise<ProductionRecord[]> {
  const result = await repo.production(from, to)
  if (!result.ok) throw new Error(result.error)
  return result.value
}

describe('demoProductionRepository', () => {
  it('tem os cinco setores do laboratório', async () => {
    const result = await repo.sectors()

    expect(result.ok && result.value.map((sector) => sector.name)).toEqual([
      'Cápsulas',
      'Semissólidos',
      'Florais',
      'Líquidos',
      'Sachês e pós',
    ])
  })

  it('o mesmo dia tem sempre a mesma produção, qualquer que seja o intervalo pedido', async () => {
    const narrow = await production('2026-11-10', '2026-11-10')
    const wide = await production('2026-11-01', '2026-11-30')

    expect(wide.filter((record) => record.date === '2026-11-10')).toEqual(narrow)
  })

  it('não produz aos domingos nem no futuro, e cápsulas é o maior setor', async () => {
    const records = await production('2026-11-01', '2026-12-31')
    const total = (sector: string) => records.filter((r) => r.sectorId === sector).reduce((sum, r) => sum + r.formulas, 0)

    expect(records.some((r) => new Date(`${r.date}T12:00`).getDay() === 0)).toBe(false)
    expect(records.every((r) => r.date < '2026-12-09')).toBe(true)
    expect(total('capsulas')).toBeGreaterThan(total('semissolidos'))
  })

  it('o estoque tem itens em todas as situações e lotes perto de vencer', async () => {
    const result = await getStockPosition(repo, '2026-12-09')
    if (!result.ok) throw new Error(result.error)

    expect(result.value.items.length).toBeGreaterThan(20)
    expect(result.value.counts.rupture).toBeGreaterThan(0)
    expect(result.value.counts.critical).toBeGreaterThan(0)
    expect(result.value.counts.warning).toBeGreaterThan(0)
    expect(result.value.counts.ok).toBeGreaterThan(0)
    expect(result.value.expiring.some((entry) => entry.daysLeft < 0)).toBe(true)
  })
})

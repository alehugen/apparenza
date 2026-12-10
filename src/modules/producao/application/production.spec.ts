import { ok } from '@/shared/domain/result'
import type { ProductionRecord, Sector, StockItem } from '../domain/production'
import type { ProductionRepository } from '../domain/productionRepository'
import { getLabOverview, getStockPosition } from './production'

const sectors: Sector[] = [
  { id: 'capsulas', name: 'Cápsulas', dailyCapacity: 100 },
  { id: 'cremes', name: 'Semissólidos', dailyCapacity: 50 },
]
const records: ProductionRecord[] = [
  { date: '2026-11-03', sectorId: 'capsulas', formulas: 80 },
  { date: '2026-11-03', sectorId: 'cremes', formulas: 40 },
  { date: '2026-12-02', sectorId: 'capsulas', formulas: 100 },
  { date: '2026-12-02', sectorId: 'cremes', formulas: 20 },
]
const stockItem = (code: string, quantity: number, sectorId: string, perFormula: number): StockItem => ({
  code,
  name: code,
  unit: 'un',
  category: 'Embalagem',
  quantity,
  minimum: 10,
  leadTimeDays: 5,
  usage: [{ sectorId, perFormula }],
  lots: [{ lot: `${code}-1`, expiry: '2026-12-30', quantity }],
})
const stock = [stockItem('POTE', 300, 'capsulas', 1), stockItem('BISNAGA', 0, 'cremes', 1), stockItem('TAMPA', 5_000, 'capsulas', 1)]

const production = vi.fn(async (from: string, to: string) => ok(records.filter((r) => r.date >= from && r.date <= to)))
const repo: ProductionRepository = {
  sectors: async () => ok(sectors),
  production,
  stock: async () => ok(stock),
}

describe('getStockPosition', () => {
  it('cruza o estoque com a produção dos últimos 30 dias', async () => {
    const result = await getStockPosition(repo, '2026-12-09')
    if (!result.ok) throw new Error()
    const position = result.value

    expect(production).toHaveBeenCalledWith('2026-11-09', '2026-12-08')
    expect(position.items.map((row) => [row.item.code, row.severity])).toEqual([
      ['BISNAGA', 'rupture'],
      // 300 potes ÷ 100 fórmulas/dia = 3 dias, menos que os 5 da reposição.
      ['POTE', 'critical'],
      ['TAMPA', 'ok'],
    ])
    expect(position.counts).toEqual({ rupture: 1, critical: 1, warning: 0, ok: 1 })
    expect(position.expiring.map((entry) => entry.item.code)).toEqual(['POTE', 'TAMPA'])
  })

  it('mostra quantas fórmulas cada setor ainda produz e por quantos dias', async () => {
    const result = await getStockPosition(repo, '2026-12-09')
    if (!result.ok) throw new Error()

    expect(result.value.capacity.map((row) => [row.sector.id, row.formulas, row.days, row.bottleneck?.code])).toEqual([
      ['capsulas', 300, 3, 'POTE'],
      ['cremes', 0, 0, 'BISNAGA'],
    ])
  })
})

describe('getLabOverview', () => {
  it('resume o mês, compara com o anterior e mostra a carga dos setores', async () => {
    const result = await getLabOverview(repo, { year: 2026, month: 12 })
    if (!result.ok) throw new Error()

    expect(result.value.summary.formulas).toBe(120)
    expect(result.value.previous?.formulas).toBe(120)
    expect(result.value.loads.map((load) => load.sector.id)).toEqual(['capsulas', 'cremes'])
    expect(result.value.daily).toHaveLength(31)
  })
})

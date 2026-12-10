import type { StockItem } from './production'
import { analyzeItem, averageDailyBySector, expiringLots, formulasPossible, stockSeverity } from './stockAnalysis'

const item = (overrides: Partial<StockItem> = {}): StockItem => ({
  code: 'CAP0',
  name: 'Cápsula nº 0',
  unit: 'un',
  category: 'Cápsula vazia',
  quantity: 6_000,
  minimum: 3_000,
  leadTimeDays: 5,
  usage: [{ sectorId: 'capsulas', perFormula: 60 }],
  lots: [],
  ...overrides,
})

describe('averageDailyBySector', () => {
  it('é a média por dia útil (dias com produção) de cada setor', () => {
    const records = [
      { date: '2026-12-01', sectorId: 'capsulas', formulas: 10 },
      { date: '2026-12-02', sectorId: 'capsulas', formulas: 30 },
      { date: '2026-12-02', sectorId: 'cremes', formulas: 4 },
    ]

    expect(averageDailyBySector(records)).toEqual({ capsulas: 20, cremes: 2 })
  })
})

describe('analyzeItem', () => {
  it('calcula consumo diário pela produção e a cobertura em dias', () => {
    const analysis = analyzeItem(item(), { capsulas: 20 })

    expect(analysis.dailyConsumption).toBe(1_200)
    expect(analysis.coverageDays).toBe(5)
  })

  it('soma o consumo de todos os setores que usam o item', () => {
    const shared = item({ usage: [{ sectorId: 'capsulas', perFormula: 1 }, { sectorId: 'cremes', perFormula: 2 }] })

    expect(analyzeItem(shared, { capsulas: 10, cremes: 5 }).dailyConsumption).toBe(20)
  })

  it('item sem consumo não tem cobertura definida', () => {
    expect(analyzeItem(item(), {}).coverageDays).toBeNull()
  })

  it('aponta o lote que vence primeiro, ignorando lotes vazios', () => {
    const withLots = item({
      lots: [
        { lot: 'A', expiry: '2027-05-01', quantity: 10 },
        { lot: 'B', expiry: '2026-12-20', quantity: 0 },
        { lot: 'C', expiry: '2027-01-10', quantity: 5 },
      ],
    })

    expect(analyzeItem(withLots, {}).nextExpiry).toEqual({ lot: 'C', expiry: '2027-01-10', quantity: 5 })
  })
})

describe('stockSeverity', () => {
  it('ruptura quando acabou', () => {
    expect(stockSeverity(item({ quantity: 0 }), 0)).toBe('rupture')
  })

  it('crítico abaixo do mínimo ou sem cobertura até a reposição chegar', () => {
    expect(stockSeverity(item({ quantity: 2_000 }), 10)).toBe('critical')
    expect(stockSeverity(item(), 4)).toBe('critical')
  })

  it('atenção quando cobre menos que duas reposições', () => {
    expect(stockSeverity(item(), 8)).toBe('warning')
  })

  it('ok com folga ou sem consumo', () => {
    expect(stockSeverity(item(), 30)).toBe('ok')
    expect(stockSeverity(item(), null)).toBe('ok')
  })
})

describe('formulasPossible', () => {
  it('é limitado pelo insumo que acaba primeiro no setor', () => {
    const items = [
      item({ code: 'CAP0', quantity: 6_000, usage: [{ sectorId: 'capsulas', perFormula: 60 }] }),
      item({ code: 'POTE', name: 'Pote 60 mL', quantity: 80, usage: [{ sectorId: 'capsulas', perFormula: 1 }] }),
      item({ code: 'BASE', quantity: 1, usage: [{ sectorId: 'cremes', perFormula: 30 }] }),
    ]

    expect(formulasPossible('capsulas', items)).toEqual({ formulas: 80, bottleneck: items[1] })
  })

  it('setor sem insumos cadastrados não tem limite calculável', () => {
    expect(formulasPossible('florais', [item()])).toEqual({ formulas: null, bottleneck: null })
  })
})

describe('expiringLots', () => {
  it('lista lotes com saldo que vencem na janela, vencidos primeiro', () => {
    const items = [
      item({
        lots: [
          { lot: 'A', expiry: '2026-12-01', quantity: 3 },
          { lot: 'B', expiry: '2027-01-15', quantity: 5 },
          { lot: 'C', expiry: '2027-06-01', quantity: 9 },
          { lot: 'D', expiry: '2026-12-15', quantity: 0 },
        ],
      }),
    ]

    expect(expiringLots(items, '2026-12-09', 60).map((entry) => [entry.lot.lot, entry.daysLeft])).toEqual([
      ['A', -8],
      ['B', 37],
    ])
  })
})

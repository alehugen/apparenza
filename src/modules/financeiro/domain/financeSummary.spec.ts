import { change, composition, markup, revenueByChannel, revenueByDay, summarize } from './financeSummary'
import type { SaleItem } from './saleItem'

const item = (overrides: Partial<SaleItem>): SaleItem => ({
  saleId: 1,
  date: '2026-11-03',
  channel: 'WhatsApp',
  kind: 'formula',
  cost: 20,
  fixedCost: 73,
  additional: 7,
  price: 200,
  ...overrides,
})

const items: SaleItem[] = [
  item({ saleId: 1 }),
  item({ saleId: 1, kind: 'acabado', cost: 30, fixedCost: 0, additional: 3, price: 100 }),
  item({ saleId: 2, date: '2026-11-05', channel: 'Balcão', cost: 50, fixedCost: 73, additional: 10, price: 300 }),
]

describe('markup', () => {
  it('é venda ÷ custo de matéria-prima', () => {
    expect(markup(600, 100)).toBe(6)
  })

  it('não existe sem custo', () => {
    expect(markup(600, 0)).toBeNull()
  })
})

describe('summarize', () => {
  it('soma os valores e calcula os indicadores', () => {
    expect(summarize(items)).toEqual({
      revenue: 600,
      cost: 100,
      fixedCost: 146,
      additional: 20,
      netMargin: 334,
      netMarginRate: 334 / 600,
      markup: 6,
      sales: 2,
      items: 3,
      formulas: 2,
      finished: 1,
      averageTicket: 300,
    })
  })

  it('fica zerado sem itens, sem dividir por zero', () => {
    const empty = summarize([])
    expect(empty.revenue).toBe(0)
    expect(empty.markup).toBeNull()
    expect(empty.netMarginRate).toBeNull()
    expect(empty.averageTicket).toBeNull()
  })
})

describe('revenueByChannel', () => {
  it('agrupa por canal, do maior para o menor, com participação', () => {
    expect(revenueByChannel(items)).toEqual([
      { channel: 'Balcão', sales: 1, revenue: 300, share: 0.5 },
      { channel: 'WhatsApp', sales: 1, revenue: 300, share: 0.5 },
    ])
  })
})

describe('revenueByDay', () => {
  it('preenche todos os dias do mês, inclusive os sem venda', () => {
    const days = revenueByDay(items, { year: 2026, month: 11 })

    expect(days).toHaveLength(30)
    expect(days[2]).toEqual({ date: '2026-11-03', revenue: 300, sales: 1 })
    expect(days[3]).toEqual({ date: '2026-11-04', revenue: 0, sales: 0 })
    expect(days[4]).toEqual({ date: '2026-11-05', revenue: 300, sales: 1 })
  })
})

describe('composition', () => {
  it('divide o faturamento em custo, custo fixo, adicional e margem', () => {
    const parts = composition(summarize(items))

    expect(parts.map((p) => [p.key, p.value])).toEqual([
      ['cost', 100],
      ['fixedCost', 146],
      ['additional', 20],
      ['netMargin', 334],
    ])
    expect(parts.reduce((total, p) => total + p.share, 0)).toBeCloseTo(1)
  })

  it('com prejuízo a margem não entra na barra', () => {
    const parts = composition(summarize([item({ price: 50, cost: 40, fixedCost: 73, additional: 5 })]))

    expect(parts.find((p) => p.key === 'netMargin')?.value).toBe(0)
  })
})

describe('change', () => {
  it('calcula a variação relativa', () => {
    expect(change(110, 100)).toBeCloseTo(0.1)
  })

  it('não existe sem base de comparação', () => {
    expect(change(110, 0)).toBeNull()
    expect(change(110, null)).toBeNull()
  })
})

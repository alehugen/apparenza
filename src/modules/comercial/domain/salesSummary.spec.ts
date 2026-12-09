import type { Sale } from './sale'
import { filterBySeller, rankSellers, salesByDay, salesByWeek, summarizeSales } from './salesSummary'

const ana = { code: 124, name: 'Ana' }
const bia = { code: 243, name: 'Bia' }
const sale = (overrides: Partial<Sale>): Sale => ({
  id: 1,
  date: '2026-11-03',
  seller: ana,
  payment: 'pago',
  cancelled: false,
  value: 100,
  ...overrides,
})

const sales: Sale[] = [
  sale({ id: 1, value: 100, payment: 'pago' }),
  sale({ id: 2, value: 300, payment: 'pendente', date: '2026-11-04' }),
  sale({ id: 3, value: 200, payment: 'convenio', seller: bia, date: '2026-11-10' }),
  sale({ id: 4, value: 50, cancelled: true, seller: bia, date: '2026-11-10' }),
]

describe('summarizeSales', () => {
  it('conta só as vendas não canceladas e separa a perda com cancelamentos', () => {
    expect(summarizeSales(sales)).toEqual({
      sales: 3,
      revenue: 600,
      averageTicket: 200,
      paid: { sales: 1, revenue: 100 },
      pending: { sales: 1, revenue: 300 },
      agreement: { sales: 1, revenue: 200 },
      cancelled: { sales: 1, revenue: 50 },
      cancellationRate: 0.25,
    })
  })

  it('sem vendas não divide por zero', () => {
    const empty = summarizeSales([])
    expect(empty.averageTicket).toBeNull()
    expect(empty.cancellationRate).toBeNull()
  })
})

describe('rankSellers', () => {
  it('ordena por número de vendas, com participação, ticket e cancelamentos', () => {
    expect(rankSellers(sales)).toEqual([
      { code: 124, name: 'Ana', sales: 2, revenue: 400, averageTicket: 200, share: 2 / 3, cancelled: { sales: 0, revenue: 0 } },
      { code: 243, name: 'Bia', sales: 1, revenue: 200, averageTicket: 200, share: 1 / 3, cancelled: { sales: 1, revenue: 50 } },
    ])
  })

  it('inclui quem só teve vendas canceladas', () => {
    const ranking = rankSellers([sale({ cancelled: true, seller: bia })])
    expect(ranking).toEqual([
      { code: 243, name: 'Bia', sales: 0, revenue: 0, averageTicket: null, share: 0, cancelled: { sales: 1, revenue: 100 } },
    ])
  })
})

describe('salesByDay', () => {
  it('cria um ponto por dia do mês, sem contar canceladas', () => {
    const days = salesByDay(sales, { year: 2026, month: 11 })

    expect(days).toHaveLength(30)
    expect(days[2]).toEqual({ start: '2026-11-03', end: '2026-11-03', sales: 1, revenue: 100 })
    expect(days[9]).toEqual({ start: '2026-11-10', end: '2026-11-10', sales: 1, revenue: 200 })
  })
})

describe('salesByWeek', () => {
  it('agrupa de segunda a domingo, recortando no começo e no fim do mês', () => {
    // Novembro de 2026 começa num domingo.
    const weeks = salesByWeek(sales, { year: 2026, month: 11 })

    expect(weeks.map((w) => [w.start, w.end])).toEqual([
      ['2026-11-01', '2026-11-01'],
      ['2026-11-02', '2026-11-08'],
      ['2026-11-09', '2026-11-15'],
      ['2026-11-16', '2026-11-22'],
      ['2026-11-23', '2026-11-29'],
      ['2026-11-30', '2026-11-30'],
    ])
    expect(weeks[1]).toMatchObject({ sales: 2, revenue: 400 })
    expect(weeks[2]).toMatchObject({ sales: 1, revenue: 200 })
  })
})

describe('filterBySeller', () => {
  it('filtra pelo código do vendedor; sem código, devolve tudo', () => {
    expect(filterBySeller(sales, 243).map((s) => s.id)).toEqual([3, 4])
    expect(filterBySeller(sales, null)).toHaveLength(4)
  })
})

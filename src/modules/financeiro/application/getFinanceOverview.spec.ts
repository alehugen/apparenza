import { err, ok } from '@/shared/domain/result'
import type { FinanceRepository } from '../domain/financeRepository'
import type { SaleItem } from '../domain/saleItem'
import { getFinanceOverview } from './getFinanceOverview'

const item = (date: string, price: number): SaleItem => ({
  saleId: price,
  date,
  channel: 'WhatsApp',
  kind: 'formula',
  cost: price / 4,
  fixedCost: 73,
  additional: 5,
  price,
})

const byMonth: Record<string, SaleItem[]> = {
  '2026-10': [item('2026-10-02', 200)],
  '2026-11': [item('2026-11-03', 300), item('2026-11-04', 100)],
}

const repo: FinanceRepository = {
  saleItems: vi.fn(async ({ year, month }) => ok(byMonth[`${year}-${String(month).padStart(2, '0')}`] ?? [])),
}

describe('getFinanceOverview', () => {
  it('monta o resumo do mês com a comparação do mês anterior', async () => {
    const result = await getFinanceOverview(repo, { year: 2026, month: 11 })

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.summary.revenue).toBe(400)
    expect(result.value.previous?.revenue).toBe(200)
    expect(result.value.daily).toHaveLength(30)
    expect(result.value.channels[0]).toMatchObject({ channel: 'WhatsApp', revenue: 400 })
    expect(result.value.composition.map((p) => p.key)).toEqual(['cost', 'fixedCost', 'additional', 'netMargin'])
  })

  it('sem dados no mês anterior não há comparação', async () => {
    const result = await getFinanceOverview(repo, { year: 2026, month: 10 })

    expect(result.ok && result.value.previous).toBeNull()
  })

  it('repassa a falha da fonte de dados', async () => {
    const failing: FinanceRepository = { saleItems: vi.fn(async () => err('unavailable' as const)) }

    expect(await getFinanceOverview(failing, { year: 2026, month: 11 })).toEqual(err('unavailable'))
  })
})

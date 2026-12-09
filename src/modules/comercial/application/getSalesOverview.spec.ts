import { err, ok } from '@/shared/domain/result'
import type { Sale } from '../domain/sale'
import type { SalesRepository } from '../domain/salesRepository'
import { getSalesOverview } from './getSalesOverview'

const ana = { code: 124, name: 'Ana' }
const bia = { code: 243, name: 'Bia' }
const sale = (id: number, date: string, seller = ana, value = 100): Sale => ({
  id,
  date,
  seller,
  payment: 'pago',
  cancelled: false,
  value,
})

const byMonth: Record<number, Sale[]> = {
  10: [sale(1, '2026-10-05'), sale(2, '2026-10-06', bia)],
  11: [sale(3, '2026-11-03'), sale(4, '2026-11-04', bia, 300), sale(5, '2026-11-05', bia, 200)],
}
const repo: SalesRepository = { sales: vi.fn(async ({ month }) => ok(byMonth[month] ?? [])) }

describe('getSalesOverview', () => {
  it('monta o resumo, a comparação, os gráficos e o ranking do mês', async () => {
    const result = await getSalesOverview(repo, { year: 2026, month: 11 }, null)

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.summary.sales).toBe(3)
    expect(result.value.previous?.sales).toBe(2)
    expect(result.value.daily).toHaveLength(30)
    expect(result.value.weekly.length).toBeGreaterThan(3)
    expect(result.value.sellers.map((s) => s.name)).toEqual(['Bia', 'Ana'])
  })

  it('o filtro de vendedor muda totais e gráficos, mas o ranking continua com todos', async () => {
    const result = await getSalesOverview(repo, { year: 2026, month: 11 }, 243)

    if (!result.ok) throw new Error()
    expect(result.value.summary).toMatchObject({ sales: 2, revenue: 500 })
    expect(result.value.previous?.sales).toBe(1)
    expect(result.value.daily.reduce((sum, day) => sum + day.sales, 0)).toBe(2)
    expect(result.value.sellers).toHaveLength(2)
  })

  it('repassa a falha da fonte de dados', async () => {
    const failing: SalesRepository = { sales: vi.fn(async () => err('unavailable' as const)) }

    expect(await getSalesOverview(failing, { year: 2026, month: 11 }, null)).toEqual(err('unavailable'))
  })
})

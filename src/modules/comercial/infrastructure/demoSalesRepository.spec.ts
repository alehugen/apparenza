import { summarizeSales } from '../domain/salesSummary'
import type { Sale } from '../domain/sale'
import { createDemoSalesRepository } from './demoSalesRepository'

const repo = createDemoSalesRepository({ today: () => new Date(2026, 11, 9), delayMs: 0 })

async function salesOf(year: number, month: number): Promise<Sale[]> {
  const result = await repo.sales({ year, month })
  if (!result.ok) throw new Error(result.error)
  return result.value
}

describe('demoSalesRepository', () => {
  it('gera sempre as mesmas vendas para o mesmo mês', async () => {
    expect(await salesOf(2026, 11)).toEqual(await salesOf(2026, 11))
    expect(await salesOf(2026, 11)).not.toEqual(await salesOf(2026, 10))
  })

  it('tem a ordem de grandeza da farmácia', async () => {
    const summary = summarizeSales(await salesOf(2026, 11))

    expect(summary.sales).toBeGreaterThan(2_200)
    expect(summary.sales).toBeLessThan(3_500)
    expect(summary.averageTicket).toBeGreaterThan(160)
    expect(summary.averageTicket).toBeLessThan(340)
    expect(summary.cancellationRate).toBeLessThan(0.03)
    expect(summary.pending.sales).toBeGreaterThan(summary.paid.sales)
  })

  it('tem 28 vendedores, com poucos concentrando a maior parte das vendas', async () => {
    const sales = await salesOf(2026, 11)
    const perSeller = new Map<number, number>()
    for (const sale of sales) perSeller.set(sale.seller.code, (perSeller.get(sale.seller.code) ?? 0) + 1)
    const ranked = [...perSeller.values()].sort((a, b) => b - a)

    expect(perSeller.size).toBe(28)
    expect(ranked.slice(0, 5).reduce((a, b) => a + b, 0) / sales.length).toBeGreaterThan(0.4)
  })

  it('não vende aos domingos, e o sábado é o dia mais fraco', async () => {
    const sales = await salesOf(2026, 11)
    const weekday = (sale: Sale) => new Date(`${sale.date}T12:00`).getDay()

    expect(sales.some((sale) => weekday(sale) === 0)).toBe(false)
    const saturdays = sales.filter((sale) => weekday(sale) === 6).length
    const mondays = sales.filter((sale) => weekday(sale) === 1).length
    expect(saturdays).toBeLessThan(mondays / 2)
  })

  it('o mês atual vai só até hoje e o futuro não tem vendas', async () => {
    expect((await salesOf(2026, 12)).every((sale) => sale.date <= '2026-12-09')).toBe(true)
    expect(await salesOf(2027, 1)).toEqual([])
  })
})

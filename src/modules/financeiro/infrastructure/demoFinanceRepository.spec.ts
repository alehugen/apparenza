import { summarize } from '../domain/financeSummary'
import type { SaleItem } from '../domain/saleItem'
import { createDemoFinanceRepository } from './demoFinanceRepository'

const today = () => new Date(2026, 11, 9)
const repo = createDemoFinanceRepository({ today, delayMs: 0 })

async function itemsOf(year: number, month: number): Promise<SaleItem[]> {
  const result = await repo.saleItems({ year, month })
  if (!result.ok) throw new Error(result.error)
  return result.value
}

describe('demoFinanceRepository', () => {
  it('gera sempre os mesmos dados para o mesmo mês', async () => {
    expect(await itemsOf(2026, 11)).toEqual(await itemsOf(2026, 11))
    expect(await itemsOf(2026, 11)).not.toEqual(await itemsOf(2026, 10))
  })

  it('tem a ordem de grandeza da farmácia', async () => {
    const summary = summarize(await itemsOf(2026, 11))

    expect(summary.revenue).toBeGreaterThan(450_000)
    expect(summary.revenue).toBeLessThan(900_000)
    expect(summary.markup).toBeGreaterThan(3)
    expect(summary.markup).toBeLessThan(5.5)
    expect(summary.formulas / summary.items).toBeGreaterThan(0.8)
    expect(summary.netMargin).toBeGreaterThan(0)
  })

  it('não vende aos domingos e fica dentro do mês', async () => {
    const items = await itemsOf(2026, 11)

    expect(items.every((i) => i.date.startsWith('2026-11-'))).toBe(true)
    expect(items.some((i) => new Date(`${i.date}T12:00`).getDay() === 0)).toBe(false)
  })

  it('o WhatsApp é o principal canal', async () => {
    const items = await itemsOf(2026, 11)
    const whatsapp = items.filter((i) => i.channel === 'WhatsApp').length

    expect(whatsapp / items.length).toBeGreaterThan(0.7)
  })

  it('o mês atual vai só até hoje e o futuro não tem dados', async () => {
    const current = await itemsOf(2026, 12)

    expect(current.length).toBeGreaterThan(0)
    expect(current.every((i) => i.date <= '2026-12-09')).toBe(true)
    expect(await itemsOf(2027, 1)).toEqual([])
  })

  it('usa o custo fixo por fórmula do sistema', async () => {
    const items = await itemsOf(2026, 11)
    const formulaFixedCosts = new Set(items.filter((i) => i.kind === 'formula').map((i) => i.fixedCost))

    expect([...formulaFixedCosts].sort()).toEqual([73, 76])
  })
})

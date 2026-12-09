import type { Payable } from '../domain/payable'
import { createDemoPayablesRepository } from './demoPayablesRepository'

const today = () => new Date(2026, 11, 9)

async function payables(date = today): Promise<Payable[]> {
  const result = await createDemoPayablesRepository({ today: date, delayMs: 0 }).openPayables()
  if (!result.ok) throw new Error(result.error)
  return result.value
}

describe('demoPayablesRepository', () => {
  it('gera a mesma agenda para o mesmo dia', async () => {
    expect(await payables()).toEqual(await payables())
  })

  it('tem a ordem de grandeza da agenda real', async () => {
    const items = await payables()
    const amount = items.reduce((sum, item) => sum + item.amount, 0)

    expect(items.length).toBeGreaterThan(140)
    expect(items.length).toBeLessThan(320)
    expect(amount).toBeGreaterThan(220_000)
    expect(amount).toBeLessThan(600_000)
  })

  it('tem parcelas vencidas, mas a maioria a vencer nos próximos meses', async () => {
    const items = await payables()
    const overdue = items.filter((item) => item.dueDate < '2026-12-09').length

    expect(overdue).toBeGreaterThan(0)
    expect(overdue / items.length).toBeLessThan(0.25)
    expect(items.some((item) => item.dueDate >= '2027-02-01')).toBe(true)
  })

  it('usa as contas do plano e inclui o contrato de empréstimo parcelado', async () => {
    const items = await payables()

    expect(new Set(items.map((item) => item.account))).toEqual(
      new Set(['Matéria-prima para estoque', 'Mercadoria para revenda', 'Empréstimos', 'Impostos']),
    )
    expect(items.find((item) => item.account === 'Empréstimos')?.note).toMatch(/^Parcelamento: \d+ de 99/)
    expect(items.every((item) => item.amount > 0)).toBe(true)
  })
})

import { ok } from '@/shared/domain/result'
import type { Payable } from '../domain/payable'
import { buildPaymentSchedule, getOpenPayables } from './paymentSchedule'

const today = '2026-12-09'
const payable = (id: string, dueDate: string, overrides: Partial<Payable> = {}): Payable => ({
  id,
  branch: 'Biolife',
  supplier: 'Alfa',
  account: 'Matéria-prima',
  invoice: '1',
  installment: 1,
  dueDate,
  amount: 100,
  ...overrides,
})
const payables = [
  payable('a', '2026-12-01'),
  payable('b', '2026-12-10', { branch: 'Batel', account: 'Impostos' }),
  payable('c', '2027-02-20'),
]

describe('buildPaymentSchedule', () => {
  it('filial e conta afetam tudo; a janela afeta só a agenda', () => {
    const schedule = buildPaymentSchedule(payables, today, { window: 'next30', branch: 'Biolife', account: null })

    expect(schedule.summary.open.count).toBe(2)
    expect(schedule.byAccount.map((row) => row.label)).toEqual(['Matéria-prima'])
    expect(schedule.agenda).toEqual([])
    expect(schedule.weekly).toHaveLength(13)
  })

  it('lista as filiais e contas de todas as parcelas, para os filtros', () => {
    const schedule = buildPaymentSchedule(payables, today, { window: 'all', branch: 'Batel', account: null })

    expect(schedule.branches).toEqual(['Batel', 'Biolife'])
    expect(schedule.accounts).toEqual(['Impostos', 'Matéria-prima'])
    expect(schedule.agenda.map((day) => day.date)).toEqual(['2026-12-10'])
  })
})

describe('getOpenPayables', () => {
  it('busca as parcelas em aberto na fonte', async () => {
    expect(await getOpenPayables({ openPayables: async () => ok(payables) })).toEqual(ok(payables))
  })
})

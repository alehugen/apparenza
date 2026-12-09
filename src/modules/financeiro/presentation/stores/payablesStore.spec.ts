import { createPinia, setActivePinia } from 'pinia'
import { err, ok } from '@/shared/domain/result'
import type { Payable } from '../../domain/payable'
import type { PayablesRepository } from '../../domain/payablesRepository'
import { createPayablesStore } from './payablesStore'

const today = () => new Date(2026, 11, 9)
const payable = (id: string, dueDate: string, branch = 'Biolife'): Payable => ({
  id,
  branch,
  supplier: 'Alfa',
  account: 'Matéria-prima',
  invoice: '1',
  installment: 1,
  dueDate,
  amount: 100,
})
const payables = [payable('a', '2026-12-01'), payable('b', '2026-12-10', 'Batel'), payable('c', '2026-12-20')]

function setup(openPayables: PayablesRepository['openPayables'] = vi.fn(async () => ok(payables))) {
  setActivePinia(createPinia())
  return createPayablesStore({ openPayables }, { today })()
}

describe('payablesStore', () => {
  it('carrega e monta a agenda dos próximos 30 dias', async () => {
    const store = setup()

    await store.load()

    expect(store.status).toBe('ready')
    expect(store.window).toBe('next30')
    expect(store.schedule?.today).toBe('2026-12-09')
    expect(store.schedule?.agenda.map((day) => day.date)).toEqual(['2026-12-10', '2026-12-20'])
  })

  it('aplica filial e janela sem buscar de novo', async () => {
    const openPayables = vi.fn(async () => ok(payables))
    const store = setup(openPayables)
    await store.load()

    store.branch = 'Biolife'
    store.window = 'overdue'

    expect(store.schedule?.summary.open.count).toBe(2)
    expect(store.schedule?.agenda.map((day) => day.date)).toEqual(['2026-12-01'])
    expect(openPayables).toHaveBeenCalledTimes(1)
  })

  it('mostra a mensagem quando a fonte falha', async () => {
    const store = setup(vi.fn(async () => err('unavailable' as const)))

    await store.load()

    expect(store.status).toBe('error')
    expect(store.error).toBe('Não foi possível carregar a agenda de pagamentos. Tente de novo em instantes.')
  })
})

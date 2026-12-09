import { createPinia, setActivePinia } from 'pinia'
import { err, ok } from '@/shared/domain/result'
import type { FinanceRepository } from '../../domain/financeRepository'
import type { SaleItem } from '../../domain/saleItem'
import { createFinanceStore } from './financeStore'

const today = () => new Date(2026, 11, 9)
const item: SaleItem = {
  saleId: 1,
  date: '2026-12-01',
  channel: 'WhatsApp',
  kind: 'formula',
  cost: 25,
  fixedCost: 73,
  additional: 5,
  price: 200,
}

function setup(saleItems: FinanceRepository['saleItems'] = vi.fn(async () => ok([item]))) {
  setActivePinia(createPinia())
  return createFinanceStore({ saleItems }, { today })()
}

describe('financeStore', () => {
  it('começa no mês atual e carrega o resumo', async () => {
    const store = setup()

    await store.load()

    expect(store.period).toEqual({ year: 2026, month: 12 })
    expect(store.status).toBe('ready')
    expect(store.overview?.summary.revenue).toBe(200)
  })

  it('não avança além do mês atual', async () => {
    const store = setup()
    expect(store.canGoNext).toBe(false)

    await store.goToPrevious()
    expect(store.period).toEqual({ year: 2026, month: 11 })
    expect(store.canGoNext).toBe(true)

    await store.goToNext()
    await store.goToNext()
    expect(store.period).toEqual({ year: 2026, month: 12 })
  })

  it('mantém o painel anterior enquanto recarrega', async () => {
    let finish: () => void = () => {}
    const saleItems = vi.fn(async () => ok([item]))
    const store = setup(saleItems)
    await store.load()

    saleItems.mockImplementationOnce(() => new Promise((resolve) => (finish = () => resolve(ok([item])))))
    const loading = store.goToPrevious()

    expect(store.refreshing).toBe(true)
    expect(store.overview).not.toBeNull()
    finish()
    await loading
    expect(store.refreshing).toBe(false)
  })

  it('ignora a resposta atrasada de um mês que já não está na tela', async () => {
    let finishSlow: () => void = () => {}
    let novemberCalls = 0
    // Só a primeira consulta de novembro demora (dezembro também consulta novembro, para comparar).
    const saleItems: FinanceRepository['saleItems'] = vi.fn(({ month }) => {
      if (month === 11 && novemberCalls++ === 0) {
        return new Promise((resolve) => (finishSlow = () => resolve(ok([{ ...item, price: 999 }]))))
      }
      return Promise.resolve(ok([item]))
    })
    const store = setup(saleItems)

    const stale = store.goToPrevious()
    await store.goToNext()
    finishSlow()
    await stale

    expect(store.period.month).toBe(12)
    expect(store.overview?.summary.revenue).toBe(200)
  })

  it('mostra a mensagem quando a fonte falha', async () => {
    const store = setup(vi.fn(async () => err('unavailable' as const)))

    await store.load()

    expect(store.status).toBe('error')
    expect(store.error).toBe('Não foi possível carregar os dados financeiros. Tente de novo em instantes.')
  })
})

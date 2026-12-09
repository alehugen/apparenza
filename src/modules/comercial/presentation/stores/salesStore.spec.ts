import { createPinia, setActivePinia } from 'pinia'
import { err, ok } from '@/shared/domain/result'
import type { Sale } from '../../domain/sale'
import type { SalesRepository } from '../../domain/salesRepository'
import { createSalesStore } from './salesStore'

const today = () => new Date(2026, 11, 9)
const ana = { code: 124, name: 'Ana' }
const bia = { code: 243, name: 'Bia' }
const sales: Sale[] = [
  { id: 1, date: '2026-12-01', seller: ana, payment: 'pago', cancelled: false, value: 100 },
  { id: 2, date: '2026-12-02', seller: bia, payment: 'pendente', cancelled: false, value: 300 },
]

function setup(fetch: SalesRepository['sales'] = vi.fn(async () => ok(sales))) {
  setActivePinia(createPinia())
  return createSalesStore({ sales: fetch }, { today })()
}

describe('salesStore', () => {
  it('começa no mês atual, sem vendedor e agrupando por dia', async () => {
    const store = setup()

    await store.load()

    expect(store.period).toEqual({ year: 2026, month: 12 })
    expect(store.sellerCode).toBeNull()
    expect(store.granularity).toBe('day')
    expect(store.overview?.summary.sales).toBe(2)
  })

  it('filtra por vendedor e volta para todos', async () => {
    const store = setup()
    await store.load()

    await store.selectSeller(243)
    expect(store.overview?.summary.sales).toBe(1)

    await store.selectSeller(null)
    expect(store.overview?.summary.sales).toBe(2)
  })

  it('lista os vendedores do filtro em ordem alfabética', async () => {
    const store = setup()
    await store.load()

    expect(store.sellerOptions.map((s) => s.name)).toEqual(['Ana', 'Bia'])
  })

  it('não avança além do mês atual', async () => {
    const store = setup()
    expect(store.canGoNext).toBe(false)

    await store.goToPrevious()
    expect(store.canGoNext).toBe(true)
  })

  it('trocar o agrupamento não recarrega os dados', async () => {
    const fetch = vi.fn(async () => ok(sales))
    const store = setup(fetch)
    await store.load()
    fetch.mockClear()

    store.granularity = 'week'

    expect(fetch).not.toHaveBeenCalled()
  })

  it('mostra a mensagem quando a fonte falha', async () => {
    const store = setup(vi.fn(async () => err('unavailable' as const)))

    await store.load()

    expect(store.status).toBe('error')
    expect(store.error).toBe('Não foi possível carregar as vendas. Tente de novo em instantes.')
  })
})

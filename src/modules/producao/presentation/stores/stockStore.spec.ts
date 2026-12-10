import { createPinia, setActivePinia } from 'pinia'
import { err, ok } from '@/shared/domain/result'
import type { StockItem } from '../../domain/production'
import type { ProductionRepository } from '../../domain/productionRepository'
import { createStockStore } from './stockStore'

const item = (code: string, name: string, quantity: number, category = 'Embalagem'): StockItem => ({
  code,
  name,
  unit: 'un',
  category,
  quantity,
  minimum: 10,
  leadTimeDays: 5,
  usage: [{ sectorId: 'capsulas', perFormula: 1 }],
  lots: [],
})

function setup(stock: ProductionRepository['stock'] = async () => ok([item('A', 'Pote', 0), item('B', 'Base creme', 5_000, 'Matéria-prima')])) {
  setActivePinia(createPinia())
  return createStockStore(
    {
      sectors: async () => ok([{ id: 'capsulas', name: 'Cápsulas', dailyCapacity: 100 }]),
      production: async () => ok([{ date: '2026-12-02', sectorId: 'capsulas', formulas: 100 }]),
      stock,
    },
    { today: () => new Date(2026, 11, 9) },
  )()
}

describe('stockStore', () => {
  it('carrega a posição de hoje', async () => {
    const store = setup()

    await store.load()

    expect(store.position?.today).toBe('2026-12-09')
    expect(store.visibleItems.map((row) => row.item.code)).toEqual(['A', 'B'])
  })

  it('filtra por categoria, situação e busca, sem buscar de novo', async () => {
    const store = setup()
    await store.load()

    store.category = 'Matéria-prima'
    expect(store.visibleItems.map((row) => row.item.code)).toEqual(['B'])

    store.category = null
    store.onlyAttention = true
    expect(store.visibleItems.map((row) => row.item.code)).toEqual(['A'])

    store.onlyAttention = false
    store.search = 'base'
    expect(store.visibleItems.map((row) => row.item.code)).toEqual(['B'])
  })

  it('mostra a mensagem quando a fonte falha', async () => {
    const store = setup(async () => err('unavailable' as const))

    await store.load()

    expect(store.status).toBe('error')
    expect(store.error).toBe('Não foi possível carregar o estoque. Tente de novo em instantes.')
  })
})

import { createPinia, setActivePinia } from 'pinia'
import { ok } from '@/shared/domain/result'
import { createLabStore } from './labStore'

function setup() {
  setActivePinia(createPinia())
  return createLabStore(
    {
      sectors: async () => ok([{ id: 'capsulas', name: 'Cápsulas', dailyCapacity: 100 }]),
      production: async (from) => ok([{ date: from, sectorId: 'capsulas', formulas: 10 }]),
      stock: async () => ok([]),
    },
    { today: () => new Date(2026, 11, 9) },
  )()
}

describe('labStore', () => {
  it('começa no mês atual e não avança além dele', async () => {
    const store = setup()
    await store.load()

    expect(store.period).toEqual({ year: 2026, month: 12 })
    expect(store.overview?.summary.formulas).toBe(10)
    expect(store.canGoNext).toBe(false)

    await store.goToPrevious()
    expect(store.period).toEqual({ year: 2026, month: 11 })
    expect(store.canGoNext).toBe(true)
  })
})

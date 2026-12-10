import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { toDateKey } from '@/shared/domain/date'
import { getStockPosition, type StockPosition } from '../../application/production'
import type { ProductionRepository } from '../../domain/productionRepository'

const ERROR_MESSAGE = 'Não foi possível carregar o estoque. Tente de novo em instantes.'

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function createStockStore(repo: ProductionRepository, { today = () => new Date() } = {}) {
  return defineStore('stock', () => {
    const position = shallowRef<StockPosition | null>(null)
    const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
    const error = ref<string | null>(null)
    // Filtros aplicados sobre o que já foi carregado: trocar não busca de novo.
    const category = ref<string | null>(null)
    /** Só ruptura, crítico e atenção. */
    const onlyAttention = ref(false)
    const search = ref('')

    const visibleItems = computed(() => {
      const query = normalize(search.value.trim())
      return (position.value?.items ?? []).filter(
        (row) =>
          (category.value === null || row.item.category === category.value) &&
          (!onlyAttention.value || row.severity !== 'ok') &&
          (!query || normalize(`${row.item.name} ${row.item.code}`).includes(query)),
      )
    })

    async function load() {
      status.value = 'loading'
      error.value = null
      const result = await getStockPosition(repo, toDateKey(today())).catch(() => null)
      if (result?.ok) {
        position.value = result.value
        status.value = 'ready'
      } else {
        status.value = 'error'
        error.value = ERROR_MESSAGE
      }
    }

    return { position, status, error, category, onlyAttention, search, visibleItems, load }
  })
}

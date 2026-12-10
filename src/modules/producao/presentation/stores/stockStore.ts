import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toDateKey } from '@/shared/domain/date'
import { useResource } from '@/shared/composables/useResource'
import { getStockPosition } from '../../application/production'
import type { ProductionRepository } from '../../domain/productionRepository'

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function createStockStore(repo: ProductionRepository, { today = () => new Date() } = {}) {
  return defineStore('stock', () => {
    const { data: position, status, error, load } = useResource(
      () => getStockPosition(repo, toDateKey(today())),
      'Não foi possível carregar o estoque. Tente de novo em instantes.',
    )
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

    return { position, status, error, category, onlyAttention, search, visibleItems, load }
  })
}

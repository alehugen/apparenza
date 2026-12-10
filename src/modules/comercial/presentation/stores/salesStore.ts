import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { usePeriodResource } from '@/shared/composables/useResource'
import { getSalesOverview } from '../../application/getSalesOverview'
import type { SalesRepository } from '../../domain/salesRepository'

export type Granularity = 'day' | 'week'

export function createSalesStore(repo: SalesRepository, { today = () => new Date() } = {}) {
  return defineStore('sales', () => {
    const sellerCode = ref<number | null>(null)
    /** Só muda a visão do gráfico; não recarrega. */
    const granularity = ref<Granularity>('day')
    const { data: overview, ...resource } = usePeriodResource(
      (period) => getSalesOverview(repo, period, sellerCode.value),
      { today, errorMessage: 'Não foi possível carregar as vendas. Tente de novo em instantes.' },
    )

    const sellerOptions = computed(() =>
      [...(overview.value?.sellers ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    )

    function selectSeller(code: number | null) {
      sellerCode.value = code
      return resource.load()
    }

    return { overview, sellerCode, granularity, sellerOptions, selectSeller, ...resource }
  })
}

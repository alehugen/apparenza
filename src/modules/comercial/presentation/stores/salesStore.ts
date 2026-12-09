import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { comparePeriods, nextPeriod, periodOf, previousPeriod, type Period } from '@/shared/domain/period'
import { getSalesOverview, type SalesOverview } from '../../application/getSalesOverview'
import type { SalesRepository } from '../../domain/salesRepository'

const ERROR_MESSAGE = 'Não foi possível carregar as vendas. Tente de novo em instantes.'

export type Granularity = 'day' | 'week'

export function createSalesStore(repo: SalesRepository, { today = () => new Date() } = {}) {
  return defineStore('sales', () => {
    const period = ref<Period>(periodOf(today()))
    const sellerCode = ref<number | null>(null)
    /** Só muda a visão do gráfico; não recarrega. */
    const granularity = ref<Granularity>('day')
    const overview = shallowRef<SalesOverview | null>(null)
    const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
    const error = ref<string | null>(null)
    let request = 0

    const canGoNext = computed(() => comparePeriods(period.value, periodOf(today())) < 0)
    const refreshing = computed(() => status.value === 'loading' && overview.value !== null)
    const sellerOptions = computed(() =>
      [...(overview.value?.sellers ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    )

    async function load(target: Period = period.value, seller: number | null = sellerCode.value) {
      const current = ++request
      period.value = target
      sellerCode.value = seller
      status.value = 'loading'
      error.value = null

      const result = await getSalesOverview(repo, target, seller).catch(() => null)
      // Outro filtro mudou enquanto esta carregava: a resposta já não vale.
      if (current !== request) return

      if (result?.ok) {
        overview.value = result.value
        status.value = 'ready'
      } else {
        status.value = 'error'
        error.value = ERROR_MESSAGE
      }
    }

    const goToPrevious = () => load(previousPeriod(period.value))
    const goToNext = () => (canGoNext.value ? load(nextPeriod(period.value)) : Promise.resolve())
    const selectSeller = (code: number | null) => load(period.value, code)

    return {
      period,
      sellerCode,
      granularity,
      overview,
      status,
      error,
      canGoNext,
      refreshing,
      sellerOptions,
      load,
      goToPrevious,
      goToNext,
      selectSeller,
    }
  })
}

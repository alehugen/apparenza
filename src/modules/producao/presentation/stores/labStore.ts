import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { comparePeriods, nextPeriod, periodOf, previousPeriod, type Period } from '@/shared/domain/period'
import { getLabOverview, type LabOverview } from '../../application/production'
import type { ProductionRepository } from '../../domain/productionRepository'

const ERROR_MESSAGE = 'Não foi possível carregar a produção. Tente de novo em instantes.'

export function createLabStore(repo: ProductionRepository, { today = () => new Date() } = {}) {
  return defineStore('lab', () => {
    const period = ref<Period>(periodOf(today()))
    const overview = shallowRef<LabOverview | null>(null)
    const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
    const error = ref<string | null>(null)
    let request = 0

    const canGoNext = computed(() => comparePeriods(period.value, periodOf(today())) < 0)
    const refreshing = computed(() => status.value === 'loading' && overview.value !== null)

    async function load(target: Period = period.value) {
      const current = ++request
      period.value = target
      status.value = 'loading'
      error.value = null
      const result = await getLabOverview(repo, target).catch(() => null)
      // Outro mês foi pedido enquanto este carregava: a resposta já não vale.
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

    return { period, overview, status, error, canGoNext, refreshing, load, goToPrevious, goToNext }
  })
}

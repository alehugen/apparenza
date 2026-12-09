import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { getFinanceOverview, type FinanceOverview } from '../../application/getFinanceOverview'
import type { FinanceRepository } from '../../domain/financeRepository'
import { comparePeriods, nextPeriod, periodOf, previousPeriod, type Period } from '@/shared/domain/period'

const ERROR_MESSAGE = 'Não foi possível carregar os dados financeiros. Tente de novo em instantes.'

export function createFinanceStore(repo: FinanceRepository, { today = () => new Date() } = {}) {
  return defineStore('finance', () => {
    const period = ref<Period>(periodOf(today()))
    const overview = shallowRef<FinanceOverview | null>(null)
    const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
    const error = ref<string | null>(null)
    let request = 0

    const canGoNext = computed(() => comparePeriods(period.value, periodOf(today())) < 0)
    /** Recarregando com um painel já na tela: ele fica, esmaecido, em vez de virar skeleton. */
    const refreshing = computed(() => status.value === 'loading' && overview.value !== null)

    async function load(target: Period = period.value) {
      const current = ++request
      period.value = target
      status.value = 'loading'
      error.value = null

      const result = await getFinanceOverview(repo, target).catch(() => null)
      // Outra troca de mês aconteceu enquanto esta carregava: a resposta já não vale.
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

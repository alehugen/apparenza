import { defineStore } from 'pinia'
import { usePeriodResource } from '@/shared/composables/useResource'
import { getFinanceOverview } from '../../application/getFinanceOverview'
import type { FinanceRepository } from '../../domain/financeRepository'

export function createFinanceStore(repo: FinanceRepository, { today = () => new Date() } = {}) {
  return defineStore('finance', () => {
    const { data: overview, ...resource } = usePeriodResource((period) => getFinanceOverview(repo, period), {
      today,
      errorMessage: 'Não foi possível carregar os dados financeiros. Tente de novo em instantes.',
    })
    return { overview, ...resource }
  })
}

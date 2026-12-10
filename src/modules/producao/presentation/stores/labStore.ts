import { defineStore } from 'pinia'
import { usePeriodResource } from '@/shared/composables/useResource'
import { getLabOverview } from '../../application/production'
import type { ProductionRepository } from '../../domain/productionRepository'

export function createLabStore(repo: ProductionRepository, { today = () => new Date() } = {}) {
  return defineStore('lab', () => {
    const { data: overview, ...resource } = usePeriodResource((period) => getLabOverview(repo, period), {
      today,
      errorMessage: 'Não foi possível carregar a produção. Tente de novo em instantes.',
    })
    return { overview, ...resource }
  })
}

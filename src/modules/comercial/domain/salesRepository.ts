import type { Period } from '@/shared/domain/period'
import type { Result } from '@/shared/domain/result'
import type { Sale } from './sale'

export type SalesError = 'unavailable'

/** Fonte das vendas. Hoje é a demonstração; depois, a integração com o sistema da farmácia. */
export interface SalesRepository {
  sales(period: Period): Promise<Result<Sale[], SalesError>>
}

import type { Result } from '@/shared/domain/result'
import type { Period } from '@/shared/domain/period'
import type { SaleItem } from './saleItem'

export type FinanceError = 'unavailable'

/** Fonte dos dados financeiros. Hoje é a demonstração; depois, a integração com o sistema da farmácia. */
export interface FinanceRepository {
  saleItems(period: Period): Promise<Result<SaleItem[], FinanceError>>
}

import type { Result } from '@/shared/domain/result'
import type { FinanceError } from './financeRepository'
import type { Payable } from './payable'

/** Parcelas em aberto da agenda de pagamentos. Hoje é a demonstração; depois, a integração. */
export interface PayablesRepository {
  openPayables(): Promise<Result<Payable[], FinanceError>>
}

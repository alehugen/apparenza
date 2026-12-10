import type { Result } from '@/shared/domain/result'
import type { ProductionRecord, Sector, StockItem } from './production'

export type ProductionError = 'unavailable'

/** Fonte do laboratório. Hoje é a demonstração; depois, a integração com o sistema da farmácia. */
export interface ProductionRepository {
  sectors(): Promise<Result<Sector[], ProductionError>>
  /** Produção por dia e setor entre `from` e `to` (AAAA-MM-DD, inclusivos). */
  production(from: string, to: string): Promise<Result<ProductionRecord[], ProductionError>>
  stock(): Promise<Result<StockItem[], ProductionError>>
}

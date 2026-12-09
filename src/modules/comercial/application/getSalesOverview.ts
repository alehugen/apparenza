import { previousPeriod, type Period } from '@/shared/domain/period'
import { ok, type Result } from '@/shared/domain/result'
import type { SalesError, SalesRepository } from '../domain/salesRepository'
import {
  filterBySeller,
  rankSellers,
  salesByDay,
  salesByWeek,
  summarizeSales,
  type SalesBucket,
  type SalesSummary,
  type SellerPerformance,
} from '../domain/salesSummary'

export interface SalesOverview {
  period: Period
  sellerCode: number | null
  /** Totais do período, já com o filtro de vendedor. */
  summary: SalesSummary
  /** Mesmo recorte no mês anterior; `null` sem dados. */
  previous: SalesSummary | null
  daily: SalesBucket[]
  weekly: SalesBucket[]
  /** Ranking com todos os vendedores: o filtro só destaca um deles. */
  sellers: SellerPerformance[]
}

export async function getSalesOverview(
  repo: SalesRepository,
  period: Period,
  sellerCode: number | null,
): Promise<Result<SalesOverview, SalesError>> {
  const [current, previous] = await Promise.all([repo.sales(period), repo.sales(previousPeriod(period))])
  if (!current.ok) return current

  const scoped = filterBySeller(current.value, sellerCode)
  const previousScoped = previous.ok ? filterBySeller(previous.value, sellerCode) : []
  return ok({
    period,
    sellerCode,
    summary: summarizeSales(scoped),
    previous: previousScoped.length > 0 ? summarizeSales(previousScoped) : null,
    daily: salesByDay(scoped, period),
    weekly: salesByWeek(scoped, period),
    sellers: rankSellers(current.value),
  })
}

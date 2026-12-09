import { periodKey, type Period } from '@/shared/domain/period'
import type { CsvCell } from '@/shared/lib/csv'
import type { SellerPerformance } from '../domain/salesSummary'

const round = (value: number) => Math.round(value * 100) / 100

/** Ranking de vendedores do período, para exportar em CSV. */
export function sellerReport(sellers: SellerPerformance[]): CsvCell[][] {
  return [
    ['Posição', 'Código', 'Vendedor', 'Vendas', 'Faturamento (R$)', 'Ticket médio (R$)', 'Participação (%)', 'Canceladas', 'Valor cancelado (R$)'],
    ...sellers.map((seller, index) => [
      index + 1,
      seller.code,
      seller.name,
      seller.sales,
      round(seller.revenue),
      round(seller.averageTicket ?? 0),
      round(seller.share * 100),
      seller.cancelled.sales,
      round(seller.cancelled.revenue),
    ]),
  ]
}

export const sellerReportFilename = (period: Period) => `vendas-por-vendedor-${periodKey(period)}.csv`

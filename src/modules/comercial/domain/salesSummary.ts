import { daysOf, type Period } from '@/shared/domain/period'
import type { PaymentStatus, Sale } from './sale'

export interface SalesTotal {
  sales: number
  revenue: number
}

export interface SalesSummary {
  /** Vendas não canceladas: as que contam nos totais. */
  sales: number
  revenue: number
  averageTicket: number | null
  paid: SalesTotal
  pending: SalesTotal
  /** Vendas em convênio (cobradas do convênio). */
  agreement: SalesTotal
  /** Canceladas: fora dos totais, mostradas como perda. */
  cancelled: SalesTotal
  /** Canceladas ÷ todas as vendas registradas. */
  cancellationRate: number | null
}

export interface SellerPerformance {
  code: number
  name: string
  sales: number
  revenue: number
  averageTicket: number | null
  /** Fração das vendas do período feitas por este vendedor. */
  share: number
  cancelled: SalesTotal
}

/** Vendas de um intervalo (um dia ou uma semana), AAAA-MM-DD inclusivo. */
export interface SalesBucket extends SalesTotal {
  start: string
  end: string
}

const ratio = (part: number, whole: number) => (whole === 0 ? null : part / whole)

function total(sales: Sale[]): SalesTotal {
  return { sales: sales.length, revenue: sales.reduce((sum, sale) => sum + sale.value, 0) }
}

export const filterBySeller = (sales: Sale[], sellerCode: number | null) =>
  sellerCode === null ? sales : sales.filter((sale) => sale.seller.code === sellerCode)

export function summarizeSales(sales: Sale[]): SalesSummary {
  const active = sales.filter((sale) => !sale.cancelled)
  const byPayment = (payment: PaymentStatus) => total(active.filter((sale) => sale.payment === payment))
  const counted = total(active)
  const cancelled = total(sales.filter((sale) => sale.cancelled))

  return {
    ...counted,
    averageTicket: ratio(counted.revenue, counted.sales),
    paid: byPayment('pago'),
    pending: byPayment('pendente'),
    agreement: byPayment('convenio'),
    cancelled,
    cancellationRate: ratio(cancelled.sales, sales.length),
  }
}

export function rankSellers(sales: Sale[]): SellerPerformance[] {
  const groups = new Map<number, { name: string; sales: Sale[] }>()
  for (const sale of sales) {
    const group = groups.get(sale.seller.code) ?? { name: sale.seller.name, sales: [] }
    group.sales.push(sale)
    groups.set(sale.seller.code, group)
  }
  const activeTotal = sales.filter((sale) => !sale.cancelled).length

  return [...groups]
    .map(([code, group]) => {
      const active = total(group.sales.filter((sale) => !sale.cancelled))
      return {
        code,
        name: group.name,
        ...active,
        averageTicket: ratio(active.revenue, active.sales),
        share: ratio(active.sales, activeTotal) ?? 0,
        cancelled: total(group.sales.filter((sale) => sale.cancelled)),
      }
    })
    .sort((a, b) => b.sales - a.sales || b.revenue - a.revenue || a.name.localeCompare(b.name, 'pt-BR'))
}

function bucketize(sales: Sale[], ranges: [string, string][]): SalesBucket[] {
  const active = sales.filter((sale) => !sale.cancelled)
  return ranges.map(([start, end]) => ({
    start,
    end,
    ...total(active.filter((sale) => sale.date >= start && sale.date <= end)),
  }))
}

export function salesByDay(sales: Sale[], period: Period): SalesBucket[] {
  return bucketize(
    sales,
    daysOf(period).map((day) => [day, day]),
  )
}

/** Semanas de segunda a domingo, recortadas no primeiro e no último dia do mês. */
export function salesByWeek(sales: Sale[], period: Period): SalesBucket[] {
  const ranges: [string, string][] = []
  for (const day of daysOf(period)) {
    const isMonday = new Date(`${day}T12:00`).getDay() === 1
    const current = ranges.at(-1)
    if (!current || isMonday) ranges.push([day, day])
    else current[1] = day
  }
  return bucketize(sales, ranges)
}

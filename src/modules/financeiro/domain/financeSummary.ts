import { daysOf, type Period } from '@/shared/domain/period'
import type { SaleItem } from './saleItem'

export interface FinanceSummary {
  revenue: number
  cost: number
  fixedCost: number
  additional: number
  /** Venda − custo − custo fixo − adicional. */
  netMargin: number
  netMarginRate: number | null
  markup: number | null
  /** Vendas distintas (uma venda pode ter vários itens). */
  sales: number
  items: number
  formulas: number
  finished: number
  averageTicket: number | null
}

export interface ChannelRevenue {
  channel: string
  sales: number
  revenue: number
  share: number
}

export interface DailyRevenue {
  date: string
  revenue: number
  sales: number
}

export type CompositionKey = 'cost' | 'fixedCost' | 'additional' | 'netMargin'

export interface CompositionPart {
  key: CompositionKey
  value: number
  share: number
}

const ratio = (part: number, whole: number) => (whole === 0 ? null : part / whole)

/** Markup = venda ÷ custo de matéria-prima (definido com o cliente em 2026-12-09). */
export const markup = (revenue: number, cost: number) => ratio(revenue, cost)

/** Variação relativa entre dois valores; sem base, não há variação. */
export const change = (current: number, previous: number | null) =>
  previous === null || previous === 0 ? null : (current - previous) / previous

export function summarize(items: SaleItem[]): FinanceSummary {
  const sum = (pick: (item: SaleItem) => number) => items.reduce((total, item) => total + pick(item), 0)
  const revenue = sum((i) => i.price)
  const cost = sum((i) => i.cost)
  const fixedCost = sum((i) => i.fixedCost)
  const additional = sum((i) => i.additional)
  const netMargin = revenue - cost - fixedCost - additional
  const sales = new Set(items.map((i) => i.saleId)).size
  const formulas = items.filter((i) => i.kind === 'formula').length

  return {
    revenue,
    cost,
    fixedCost,
    additional,
    netMargin,
    netMarginRate: ratio(netMargin, revenue),
    markup: markup(revenue, cost),
    sales,
    items: items.length,
    formulas,
    finished: items.length - formulas,
    averageTicket: ratio(revenue, sales),
  }
}

export function revenueByChannel(items: SaleItem[]): ChannelRevenue[] {
  const groups = new Map<string, { sales: Set<number>; revenue: number }>()
  for (const item of items) {
    const group = groups.get(item.channel) ?? { sales: new Set(), revenue: 0 }
    group.sales.add(item.saleId)
    group.revenue += item.price
    groups.set(item.channel, group)
  }
  const total = items.reduce((sum, item) => sum + item.price, 0)
  return [...groups]
    .map(([channel, group]) => ({
      channel,
      sales: group.sales.size,
      revenue: group.revenue,
      share: ratio(group.revenue, total) ?? 0,
    }))
    .sort((a, b) => b.revenue - a.revenue || a.channel.localeCompare(b.channel, 'pt-BR'))
}

export function revenueByDay(items: SaleItem[], period: Period): DailyRevenue[] {
  const days = new Map(daysOf(period).map((date) => [date, { revenue: 0, sales: new Set<number>() }]))
  for (const item of items) {
    const day = days.get(item.date)
    if (!day) continue
    day.revenue += item.price
    day.sales.add(item.saleId)
  }
  return [...days].map(([date, day]) => ({ date, revenue: day.revenue, sales: day.sales.size }))
}

/** Para onde vai o faturamento. Com prejuízo, a margem entra como zero (a barra não mostra negativo). */
export function composition(summary: FinanceSummary): CompositionPart[] {
  const parts: [CompositionKey, number][] = [
    ['cost', summary.cost],
    ['fixedCost', summary.fixedCost],
    ['additional', summary.additional],
    ['netMargin', Math.max(0, summary.netMargin)],
  ]
  const total = parts.reduce((sum, [, value]) => sum + value, 0)
  return parts.map(([key, value]) => ({ key, value, share: ratio(value, total) ?? 0 }))
}

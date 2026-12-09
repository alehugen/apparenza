import { formatCurrency, formatInteger } from '@/shared/lib/format'
import type { DailyRevenue } from '../../domain/financeSummary'

const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)

export const dayLabel = (date: string) => String(Number(date.slice(8, 10)))

/** Índices dos dias marcados no eixo: o dia 1 e depois de 5 em 5. */
export function dayTicks(totalDays: number) {
  const ticks = [0]
  for (let index = 4; index < totalDays; index += 5) ticks.push(index)
  return ticks
}

/** Tooltip de um dia: o valor em destaque, a data e as vendas em segundo plano. */
export function tooltipHtml(day: DailyRevenue) {
  const date = longDate.format(new Date(`${day.date}T12:00`))
  const value = day.sales > 0 ? formatCurrency(day.revenue) : 'Sem vendas'
  const sales = day.sales > 0 ? `<span>${formatInteger(day.sales)} vendas</span>` : ''
  return `<div class="grid gap-0.5 rounded-lg border bg-popover px-3 py-2 text-xs text-muted-foreground shadow-lg"><strong class="text-sm font-semibold text-popover-foreground">${escapeHtml(value)}</strong><span>${escapeHtml(date)}</span>${sales}</div>`
}

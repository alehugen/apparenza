import { addDays, startOfWeek } from '@/shared/domain/date'
import type { Payable } from './payable'

export type DueStatus = 'overdue' | 'today' | 'upcoming'

/** Janelas da agenda: vencidas, a partir de hoje (7 ou 30 dias) ou tudo em aberto. */
export type DueWindow = 'overdue' | 'next7' | 'next30' | 'all'

export interface PayablesTotal {
  count: number
  amount: number
}

export interface PayablesSummary {
  open: PayablesTotal
  overdue: PayablesTotal
  dueToday: PayablesTotal
  /** De hoje até daqui a 6 dias. */
  next7: PayablesTotal
  /** De hoje até daqui a 29 dias. */
  next30: PayablesTotal
}

export interface AgendaDay {
  date: string
  total: number
  items: Payable[]
}

export interface AmountShare {
  label: string
  amount: number
  count: number
  share: number
}

export interface WeekAmount {
  start: string
  end: string
  amount: number
  count: number
}

export interface PayableFilters {
  branch: string | null
  account: string | null
}

export function dueStatus(payable: Payable, today: string): DueStatus {
  if (payable.dueDate < today) return 'overdue'
  return payable.dueDate === today ? 'today' : 'upcoming'
}

export function inWindow(payable: Payable, window: DueWindow, today: string) {
  switch (window) {
    case 'overdue':
      return payable.dueDate < today
    case 'next7':
      return payable.dueDate >= today && payable.dueDate <= addDays(today, 6)
    case 'next30':
      return payable.dueDate >= today && payable.dueDate <= addDays(today, 29)
    case 'all':
      return true
  }
}

const total = (payables: Payable[]): PayablesTotal => ({
  count: payables.length,
  amount: payables.reduce((sum, payable) => sum + payable.amount, 0),
})

export const filterPayables = (payables: Payable[], { branch, account }: PayableFilters) =>
  payables.filter((payable) => (branch === null || payable.branch === branch) && (account === null || payable.account === account))

export function summarizePayables(payables: Payable[], today: string): PayablesSummary {
  return {
    open: total(payables),
    overdue: total(payables.filter((p) => inWindow(p, 'overdue', today))),
    dueToday: total(payables.filter((p) => p.dueDate === today)),
    next7: total(payables.filter((p) => inWindow(p, 'next7', today))),
    next30: total(payables.filter((p) => inWindow(p, 'next30', today))),
  }
}

export function agendaByDate(payables: Payable[]): AgendaDay[] {
  const days = new Map<string, Payable[]>()
  for (const payable of payables) days.set(payable.dueDate, [...(days.get(payable.dueDate) ?? []), payable])
  return [...days]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({
      date,
      total: total(items).amount,
      items: items.sort((a, b) => a.supplier.localeCompare(b.supplier, 'pt-BR') || b.amount - a.amount),
    }))
}

function amountBy(payables: Payable[], key: (payable: Payable) => string): AmountShare[] {
  const groups = new Map<string, Payable[]>()
  for (const payable of payables) groups.set(key(payable), [...(groups.get(key(payable)) ?? []), payable])
  const whole = total(payables).amount
  return [...groups]
    .map(([label, items]) => ({ label, ...total(items), share: whole === 0 ? 0 : total(items).amount / whole }))
    .sort((a, b) => b.amount - a.amount || a.label.localeCompare(b.label, 'pt-BR'))
}

export const amountByAccount = (payables: Payable[]) => amountBy(payables, (payable) => payable.account)

/** Maiores fornecedores; o resto vira uma linha "Outros" (skill dataviz: nada de cauda infinita). */
export function amountBySupplier(payables: Payable[], limit = 7): AmountShare[] {
  const ranked = amountBy(payables, (payable) => payable.supplier)
  if (ranked.length <= limit + 1) return ranked
  const rest = ranked.slice(limit)
  return [
    ...ranked.slice(0, limit),
    {
      label: `Outros fornecedores (${rest.length})`,
      amount: rest.reduce((sum, row) => sum + row.amount, 0),
      count: rest.reduce((sum, row) => sum + row.count, 0),
      share: rest.reduce((sum, row) => sum + row.share, 0),
    },
  ]
}

/** O que vence em cada semana (segunda a domingo), da semana atual em diante. Vencidas ficam fora. */
export function amountByWeek(payables: Payable[], today: string, weeks = 13): WeekAmount[] {
  const first = startOfWeek(today)
  return Array.from({ length: weeks }, (_, index) => {
    const start = addDays(first, index * 7)
    const end = addDays(start, 6)
    const inWeek = payables.filter((p) => p.dueDate >= today && p.dueDate >= start && p.dueDate <= end)
    return { start, end, ...total(inWeek) }
  })
}

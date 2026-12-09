import type { Payable } from '../domain/payable'
import type { PayablesRepository } from '../domain/payablesRepository'
import {
  agendaByDate,
  amountByAccount,
  amountBySupplier,
  amountByWeek,
  filterPayables,
  inWindow,
  summarizePayables,
  type AgendaDay,
  type AmountShare,
  type DueWindow,
  type PayablesSummary,
  type WeekAmount,
} from '../domain/paymentSchedule'

export interface ScheduleFilters {
  window: DueWindow
  branch: string | null
  account: string | null
}

export interface PaymentSchedule {
  today: string
  filters: ScheduleFilters
  summary: PayablesSummary
  weekly: WeekAmount[]
  byAccount: AmountShare[]
  bySupplier: AmountShare[]
  /** Agenda da janela escolhida. */
  agenda: AgendaDay[]
  /** Opções dos filtros, de todas as parcelas (não mudam com o filtro). */
  branches: string[]
  accounts: string[]
}

export const getOpenPayables = (repo: PayablesRepository) => repo.openPayables()

const distinct = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'pt-BR'))

/** Filial e conta valem para o painel todo; a janela de vencimento só para a agenda. */
export function buildPaymentSchedule(payables: Payable[], today: string, filters: ScheduleFilters): PaymentSchedule {
  const scoped = filterPayables(payables, filters)
  return {
    today,
    filters,
    summary: summarizePayables(scoped, today),
    weekly: amountByWeek(scoped, today),
    byAccount: amountByAccount(scoped),
    bySupplier: amountBySupplier(scoped),
    agenda: agendaByDate(scoped.filter((payable) => inWindow(payable, filters.window, today))),
    branches: distinct(payables.map((payable) => payable.branch)),
    accounts: distinct(payables.map((payable) => payable.account)),
  }
}

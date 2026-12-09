import { ok, type Result } from '@/shared/domain/result'
import type { FinanceError, FinanceRepository } from '../domain/financeRepository'
import {
  composition,
  revenueByChannel,
  revenueByDay,
  summarize,
  type ChannelRevenue,
  type CompositionPart,
  type DailyRevenue,
  type FinanceSummary,
} from '../domain/financeSummary'
import { previousPeriod, type Period } from '@/shared/domain/period'

export interface FinanceOverview {
  period: Period
  summary: FinanceSummary
  /** Resumo do mês anterior, para as variações; `null` sem dados. */
  previous: FinanceSummary | null
  daily: DailyRevenue[]
  channels: ChannelRevenue[]
  composition: CompositionPart[]
}

export async function getFinanceOverview(
  repo: FinanceRepository,
  period: Period,
): Promise<Result<FinanceOverview, FinanceError>> {
  const [current, previous] = await Promise.all([repo.saleItems(period), repo.saleItems(previousPeriod(period))])
  if (!current.ok) return current

  const summary = summarize(current.value)
  return ok({
    period,
    summary,
    previous: previous.ok && previous.value.length > 0 ? summarize(previous.value) : null,
    daily: revenueByDay(current.value, period),
    channels: revenueByChannel(current.value),
    composition: composition(summary),
  })
}

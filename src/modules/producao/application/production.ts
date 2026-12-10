import { addDays } from '@/shared/domain/date'
import { daysOf, previousPeriod, type Period } from '@/shared/domain/period'
import { ok, type Result } from '@/shared/domain/result'
import { dailyFormulas, sectorLoads, summarizeProduction, type LabSummary, type SectorLoad } from '../domain/labSummary'
import type { Sector, StockItem } from '../domain/production'
import type { ProductionError, ProductionRepository } from '../domain/productionRepository'
import {
  analyzeItem,
  averageDailyBySector,
  expiringLots,
  formulasPossible,
  type ExpiringLot,
  type ItemAnalysis,
  type StockSeverity,
} from '../domain/stockAnalysis'

/** Janela de produção usada para estimar o consumo diário dos insumos. */
const CONSUMPTION_WINDOW_DAYS = 30
const SEVERITY_ORDER: StockSeverity[] = ['rupture', 'critical', 'warning', 'ok']

export interface SectorCapacity {
  sector: Sector
  averagePerDay: number
  /** Fórmulas que o estoque atual ainda permite; `null` se o setor não tem insumos cadastrados. */
  formulas: number | null
  /** Dias de produção no ritmo atual. */
  days: number | null
  bottleneck: StockItem | null
}

export interface StockPosition {
  today: string
  /** Itens do mais urgente ao mais folgado. */
  items: ItemAnalysis[]
  counts: Record<StockSeverity, number>
  expiring: ExpiringLot[]
  capacity: SectorCapacity[]
  categories: string[]
}

export interface LabOverview {
  period: Period
  summary: LabSummary
  previous: LabSummary | null
  loads: SectorLoad[]
  daily: { date: string; formulas: number }[]
}

export async function getStockPosition(
  repo: ProductionRepository,
  today: string,
): Promise<Result<StockPosition, ProductionError>> {
  const [sectors, production, stock] = await Promise.all([
    repo.sectors(),
    repo.production(addDays(today, -CONSUMPTION_WINDOW_DAYS), addDays(today, -1)),
    repo.stock(),
  ])
  if (!sectors.ok) return sectors
  if (!production.ok) return production
  if (!stock.ok) return stock

  const averageDaily = averageDailyBySector(production.value)
  const coverage = (row: ItemAnalysis) => row.coverageDays ?? Number.POSITIVE_INFINITY
  const items = stock.value
    .map((item) => analyzeItem(item, averageDaily))
    .sort(
      (a, b) =>
        SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) ||
        coverage(a) - coverage(b) ||
        a.item.name.localeCompare(b.item.name, 'pt-BR'),
    )
  const counts = Object.fromEntries(
    SEVERITY_ORDER.map((severity) => [severity, items.filter((row) => row.severity === severity).length]),
  ) as Record<StockSeverity, number>

  return ok({
    today,
    items,
    counts,
    expiring: expiringLots(stock.value, today),
    capacity: sectors.value.map((sector) => {
      const averagePerDay = averageDaily[sector.id] ?? 0
      const { formulas, bottleneck } = formulasPossible(sector.id, stock.value)
      return {
        sector,
        averagePerDay,
        formulas,
        days: formulas === null || averagePerDay === 0 ? null : formulas / averagePerDay,
        bottleneck,
      }
    }),
    categories: [...new Set(stock.value.map((item) => item.category))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
  })
}

export async function getLabOverview(
  repo: ProductionRepository,
  period: Period,
): Promise<Result<LabOverview, ProductionError>> {
  const range = (target: Period) => {
    const days = daysOf(target)
    return [days[0]!, days.at(-1)!] as const
  }
  const [sectors, current, previous] = await Promise.all([
    repo.sectors(),
    repo.production(...range(period)),
    repo.production(...range(previousPeriod(period))),
  ])
  if (!sectors.ok) return sectors
  if (!current.ok) return current

  return ok({
    period,
    summary: summarizeProduction(current.value, sectors.value),
    previous: previous.ok && previous.value.length > 0 ? summarizeProduction(previous.value, sectors.value) : null,
    loads: sectorLoads(current.value, sectors.value),
    daily: dailyFormulas(current.value, period),
  })
}

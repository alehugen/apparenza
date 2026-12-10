import { addDays, daysBetween } from '@/shared/domain/date'
import type { ProductionRecord, StockItem, StockLot } from './production'

/** Ruptura (acabou), crítico (abaixo do mínimo ou não aguenta até a reposição), atenção, ok. */
export type StockSeverity = 'rupture' | 'critical' | 'warning' | 'ok'

export interface ItemAnalysis {
  item: StockItem
  /** Consumo médio por dia útil, pela produção recente. */
  dailyConsumption: number
  /** Dias de produção que o estoque cobre; `null` se o item não está sendo consumido. */
  coverageDays: number | null
  severity: StockSeverity
  nextExpiry: StockLot | null
}

export interface ExpiringLot {
  item: StockItem
  lot: StockLot
  /** Negativo quando já venceu. */
  daysLeft: number
}

/** Média de fórmulas por dia útil (dias com produção) de cada setor. */
export function averageDailyBySector(records: ProductionRecord[]): Record<string, number> {
  const workingDays = new Set(records.filter((record) => record.formulas > 0).map((record) => record.date)).size
  const totals: Record<string, number> = {}
  for (const record of records) totals[record.sectorId] = (totals[record.sectorId] ?? 0) + record.formulas
  return Object.fromEntries(Object.entries(totals).map(([sector, total]) => [sector, workingDays ? total / workingDays : 0]))
}

export function stockSeverity(item: StockItem, coverageDays: number | null): StockSeverity {
  if (item.quantity <= 0) return 'rupture'
  if (item.quantity < item.minimum) return 'critical'
  if (coverageDays === null) return 'ok'
  if (coverageDays < item.leadTimeDays) return 'critical'
  return coverageDays < item.leadTimeDays * 2 ? 'warning' : 'ok'
}

export function analyzeItem(item: StockItem, averageDaily: Record<string, number>): ItemAnalysis {
  const dailyConsumption = item.usage.reduce((sum, use) => sum + use.perFormula * (averageDaily[use.sectorId] ?? 0), 0)
  const coverageDays = dailyConsumption > 0 ? item.quantity / dailyConsumption : null
  const nextExpiry =
    item.lots.filter((lot) => lot.quantity > 0).sort((a, b) => a.expiry.localeCompare(b.expiry))[0] ?? null
  return { item, dailyConsumption, coverageDays, severity: stockSeverity(item, coverageDays), nextExpiry }
}

/**
 * Quantas fórmulas o setor ainda produz com o estoque atual: o insumo que acaba primeiro limita.
 * shortcut: olha cada setor isoladamente (um insumo dividido entre setores conta inteiro para cada um).
 */
export function formulasPossible(sectorId: string, items: StockItem[]) {
  let result: { formulas: number | null; bottleneck: StockItem | null } = { formulas: null, bottleneck: null }
  for (const item of items) {
    const use = item.usage.find((entry) => entry.sectorId === sectorId)
    if (!use || use.perFormula <= 0) continue
    const formulas = Math.floor(Math.max(0, item.quantity) / use.perFormula)
    if (result.formulas === null || formulas < result.formulas) result = { formulas, bottleneck: item }
  }
  return result
}

/** Lotes com saldo que vencem até `withinDays` dias (os vencidos entram), do mais urgente ao menos. */
export function expiringLots(items: StockItem[], today: string, withinDays = 60): ExpiringLot[] {
  const limit = addDays(today, withinDays)
  return items
    .flatMap((item) => item.lots.filter((lot) => lot.quantity > 0 && lot.expiry <= limit).map((lot) => ({ item, lot })))
    .map((entry) => ({ ...entry, daysLeft: daysBetween(today, entry.lot.expiry) }))
    .sort((a, b) => a.daysLeft - b.daysLeft)
}

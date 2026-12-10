import { daysOf, type Period } from '@/shared/domain/period'
import type { ProductionRecord, Sector } from './production'

export interface LabSummary {
  formulas: number
  /** Dias com alguma produção. */
  workingDays: number
  averagePerDay: number | null
  /** Soma das capacidades diárias dos setores. */
  capacityPerDay: number
  /** Média por dia útil ÷ capacidade diária. */
  utilization: number | null
  peak: { date: string; formulas: number } | null
}

export interface SectorLoad {
  sector: Sector
  formulas: number
  averagePerDay: number | null
  utilization: number | null
}

const ratio = (part: number, whole: number) => (whole === 0 ? null : part / whole)

function totalsByDate(records: ProductionRecord[]) {
  const totals = new Map<string, number>()
  for (const record of records) totals.set(record.date, (totals.get(record.date) ?? 0) + record.formulas)
  return totals
}

const workingDaysOf = (records: ProductionRecord[]) => [...totalsByDate(records).values()].filter((total) => total > 0).length

export function summarizeProduction(records: ProductionRecord[], sectors: Sector[]): LabSummary {
  const totals = totalsByDate(records)
  const formulas = records.reduce((sum, record) => sum + record.formulas, 0)
  const workingDays = workingDaysOf(records)
  const averagePerDay = ratio(formulas, workingDays)
  const capacityPerDay = sectors.reduce((sum, sector) => sum + sector.dailyCapacity, 0)
  const peakEntry = [...totals].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
  return {
    formulas,
    workingDays,
    averagePerDay,
    capacityPerDay,
    utilization: averagePerDay === null ? null : ratio(averagePerDay, capacityPerDay),
    peak: peakEntry && peakEntry[1] > 0 ? { date: peakEntry[0], formulas: peakEntry[1] } : null,
  }
}

export function sectorLoads(records: ProductionRecord[], sectors: Sector[]): SectorLoad[] {
  const workingDays = workingDaysOf(records)
  return sectors.map((sector) => {
    const formulas = records.filter((record) => record.sectorId === sector.id).reduce((sum, record) => sum + record.formulas, 0)
    const averagePerDay = ratio(formulas, workingDays)
    return {
      sector,
      formulas,
      averagePerDay,
      utilization: averagePerDay === null ? null : ratio(averagePerDay, sector.dailyCapacity),
    }
  })
}

export function dailyFormulas(records: ProductionRecord[], period: Period) {
  const totals = totalsByDate(records)
  return daysOf(period).map((date) => ({ date, formulas: totals.get(date) ?? 0 }))
}

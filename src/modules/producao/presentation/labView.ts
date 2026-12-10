import { periodKey, type Period } from '@/shared/domain/period'
import { change } from '@/shared/domain/ratio'
import { formatInteger, formatLongDate, formatMonth, formatPercent, formatPreviousMonth } from '@/shared/lib/format'
import type { PdfReport } from '@/shared/lib/pdf'
import type { TableModel } from '@/shared/lib/table'
import { dayLabel, dayTicks, type ColumnDatum } from '@/shared/ui/column-chart'
import type { MeterRow } from '@/shared/ui/meter-list'
import type { StatIndicator } from '@/shared/ui/stat-tile'
import type { LabOverview } from '../application/production'

export const labComparedTo = (overview: LabOverview) => formatPreviousMonth(overview.period)

export function labIndicators({ summary, previous }: LabOverview): StatIndicator[] {
  return [
    {
      label: 'Fórmulas produzidas',
      value: formatInteger(summary.formulas),
      caption: `${formatInteger(summary.workingDays)} dias com produção`,
      change: change(summary.formulas, previous?.formulas),
      higherIsBetter: true,
    },
    {
      label: 'Média por dia útil',
      value: summary.averagePerDay === null ? '—' : formatInteger(Math.round(summary.averagePerDay)),
      caption: 'Fórmulas por dia com produção',
      change: change(summary.averagePerDay, previous?.averagePerDay),
      higherIsBetter: true,
    },
    {
      label: 'Uso da capacidade',
      value: summary.utilization === null ? '—' : formatPercent(summary.utilization),
      caption: `De ${formatInteger(summary.capacityPerDay)} fórmulas por dia`,
      change: null,
      higherIsBetter: true,
    },
    {
      label: 'Dia de pico',
      value: summary.peak ? formatInteger(summary.peak.formulas) : '—',
      caption: summary.peak ? formatLongDate(summary.peak.date) : undefined,
      change: null,
      higherIsBetter: true,
    },
  ]
}

export const labColumns = ({ daily }: LabOverview): ColumnDatum[] =>
  daily.map((day) => ({
    tick: dayLabel(day.date),
    value: day.formulas,
    title: day.formulas > 0 ? `${formatInteger(day.formulas)} fórmulas` : 'Sem produção',
    subtitle: formatLongDate(day.date),
  }))

export const labTicks = (overview: LabOverview) => dayTicks(overview.daily.length)

/** Uso da capacidade por setor: a partir de 80% pede atenção; de 95% está no limite. */
export const sectorMeters = ({ loads }: LabOverview): MeterRow[] =>
  loads.map((load) => {
    const utilization = load.utilization ?? 0
    return {
      key: load.sector.id,
      label: load.sector.name,
      value: utilization,
      display: load.utilization === null ? '—' : formatPercent(utilization, 0),
      detail: `${formatInteger(Math.round(load.averagePerDay ?? 0))} de ${formatInteger(load.sector.dailyCapacity)} fórmulas por dia útil`,
      tone: utilization >= 0.95 ? 'critical' : utilization >= 0.8 ? 'warning' : 'ok',
    }
  })

export const labDailyTable = ({ daily }: LabOverview): TableModel => ({
  head: ['Dia', 'Fórmulas'],
  align: ['left', 'right'],
  body: daily.map((day) => [formatLongDate(day.date), formatInteger(day.formulas)]),
})

export const sectorTable = ({ loads }: LabOverview): TableModel => ({
  head: ['Setor', 'Fórmulas', 'Média por dia útil', 'Capacidade por dia', 'Uso'],
  align: ['left', 'right', 'right', 'right', 'right'],
  body: loads.map((load) => [
    load.sector.name,
    formatInteger(load.formulas),
    load.averagePerDay === null ? '—' : formatInteger(Math.round(load.averagePerDay)),
    formatInteger(load.sector.dailyCapacity),
    load.utilization === null ? '—' : formatPercent(load.utilization),
  ]),
})

export function labReport(overview: LabOverview, { generatedAt = new Date(), demo = false } = {}): PdfReport {
  return {
    title: 'Produção do laboratório',
    subtitle: `${formatMonth(overview.period, { withYear: true })}, comparado com ${labComparedTo(overview)}`,
    generatedAt,
    demo,
    sections: [
      { kind: 'stats', items: labIndicators(overview).map(({ label, value, caption }) => ({ label, value, caption })) },
      { kind: 'columns', title: 'Fórmulas por dia', data: labColumns(overview), ticks: labTicks(overview), formatAxis: formatInteger },
      { kind: 'meters', title: 'Uso da capacidade por setor', rows: sectorMeters(overview) },
      { kind: 'table', title: 'Setores em detalhe', ...sectorTable(overview) },
    ],
  }
}

export const labReportFilename = (period: Period) => `producao-${periodKey(period)}.pdf`

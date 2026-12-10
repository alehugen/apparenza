import type { CsvCell } from '@/shared/lib/csv'
import { formatDate, formatInteger, plural } from '@/shared/lib/format'
import type { PdfReport } from '@/shared/lib/pdf'
import type { TableModel } from '@/shared/lib/table'
import type { MeterRow } from '@/shared/ui/meter-list'
import type { StatIndicator } from '@/shared/ui/stat-tile'
import type { StockPosition } from '../application/production'
import type { ItemAnalysis, StockSeverity } from '../domain/stockAnalysis'

export const severityLabels: Record<StockSeverity, string> = {
  rupture: 'Ruptura',
  critical: 'Crítico',
  warning: 'Atenção',
  ok: 'Em dia',
}

/** Horizonte do medidor de capacidade: 30 dias de produção enchem a barra. */
const CAPACITY_HORIZON_DAYS = 30


export function formatQuantity(value: number, unit: string) {
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${unit}`
}

export function coverageLabel(days: number | null) {
  if (days === null) return 'Sem consumo'
  if (days <= 0) return 'Esgotado'
  if (days < 1) return 'Menos de 1 dia'
  return plural(Math.round(days), 'dia', 'dias')
}

export function expiryLabel(daysLeft: number) {
  if (daysLeft < -1) return `Venceu há ${daysLeft * -1} dias`
  if (daysLeft === -1) return 'Venceu ontem'
  if (daysLeft === 0) return 'Vence hoje'
  return daysLeft === 1 ? 'Vence amanhã' : `Vence em ${daysLeft} dias`
}

function median(values: number[]) {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
}

export function stockIndicators({ counts, expiring, items }: StockPosition): StatIndicator[] {
  const item = (label: string, value: string, caption?: string): StatIndicator => ({
    label,
    value,
    caption,
    change: null,
    higherIsBetter: true,
  })
  const expired = expiring.filter((entry) => entry.daysLeft < 0).length
  const coverage = median(items.map((row) => row.coverageDays).filter((days): days is number => days !== null))
  return [
    item(
      'Precisam de reposição',
      formatInteger(counts.rupture + counts.critical),
      `${formatInteger(counts.rupture)} em ruptura e ${plural(counts.critical, 'crítico', 'críticos')}`,
    ),
    item('Em atenção', formatInteger(counts.warning), 'Cobrem menos de duas reposições'),
    item('Lotes vencendo em 60 dias', formatInteger(expiring.length), expired > 0 ? plural(expired, 'já vencido', 'já vencidos') : undefined),
    item('Itens em dia', formatInteger(counts.ok), `de ${formatInteger(items.length)} acompanhados`),
    item('Cobertura mediana', coverage === null ? '—' : coverageLabel(coverage), 'Dias de produção no ritmo atual'),
  ]
}

export function capacityMeters({ capacity }: StockPosition): MeterRow[] {
  return capacity.map((row) => {
    if (row.formulas === null || row.bottleneck === null) {
      return { key: row.sector.id, label: row.sector.name, value: 0, display: '—', detail: 'Sem insumos cadastrados', tone: 'ok' }
    }
    const lead = row.bottleneck.leadTimeDays
    const days = row.days
    const tone = row.formulas === 0 || (days !== null && days < lead) ? 'critical' : days !== null && days < lead * 2 ? 'warning' : 'ok'
    return {
      key: row.sector.id,
      label: row.sector.name,
      value: days === null ? 1 : days / CAPACITY_HORIZON_DAYS,
      display: row.formulas === 0 ? 'Parado' : days === null ? 'Sem produção recente' : coverageLabel(days),
      detail:
        row.formulas === 0
          ? `${row.bottleneck.name} acabou`
          : `Cerca de ${formatInteger(row.formulas)} fórmulas, limitado por ${row.bottleneck.name}`,
      tone,
    }
  })
}

export const capacityTable = ({ capacity }: StockPosition): TableModel => ({
  head: ['Setor', 'Fórmulas por dia', 'Fórmulas possíveis', 'Limitado por'],
  align: ['left', 'right', 'right', 'left'],
  body: capacity.map((row) => [
    row.sector.name,
    formatInteger(Math.round(row.averagePerDay)),
    row.formulas === null ? '—' : formatInteger(row.formulas),
    row.bottleneck?.name ?? '—',
  ]),
})

export const consumptionLabel = (row: ItemAnalysis) =>
  row.dailyConsumption > 0 ? `${formatQuantity(row.dailyConsumption, row.item.unit)}/dia` : '—'

export function stockCsv(items: ItemAnalysis[]): CsvCell[][] {
  const round = (value: number) => Math.round(value * 10) / 10
  return [
    ['Código', 'Item', 'Categoria', 'Situação', 'Estoque', 'Unidade', 'Consumo por dia', 'Cobertura (dias)', 'Mínimo', 'Reposição (dias)', 'Próxima validade'],
    ...items.map((row) => [
      row.item.code,
      row.item.name,
      row.item.category,
      severityLabels[row.severity],
      row.item.quantity,
      row.item.unit,
      round(row.dailyConsumption),
      row.coverageDays === null ? '' : round(row.coverageDays),
      row.item.minimum,
      row.item.leadTimeDays,
      row.nextExpiry ? formatDate(row.nextExpiry.expiry) : '',
    ]),
  ]
}

export const stockCsvFilename = (today: string) => `estoque-laboratorio-${today}.csv`
export const stockReportFilename = (today: string) => `estoque-laboratorio-${today}.pdf`

export function stockReport(
  position: StockPosition,
  items: ItemAnalysis[],
  { generatedAt = new Date(), demo = false, filters = 'todas as categorias' } = {},
): PdfReport {
  return {
    title: 'Estoque do laboratório',
    subtitle: `Posição de ${formatDate(position.today)}, ${filters}`,
    generatedAt,
    demo,
    sections: [
      { kind: 'stats', items: stockIndicators(position).map(({ label, value, caption }) => ({ label, value, caption })) },
      {
        kind: 'meters',
        title: 'Quanto cada setor produz com o estoque atual',
        description: 'Dias de produção no ritmo dos últimos 30 dias, até o primeiro insumo acabar.',
        rows: capacityMeters(position),
      },
      {
        kind: 'table',
        title: 'Itens',
        head: ['Item', 'Situação', 'Estoque', 'Consumo', 'Cobertura', 'Validade'],
        align: ['left', 'left', 'right', 'right', 'right', 'left'],
        body: items.map((row) => [
          row.item.name,
          severityLabels[row.severity],
          formatQuantity(row.item.quantity, row.item.unit),
          consumptionLabel(row),
          coverageLabel(row.coverageDays),
          row.nextExpiry ? formatDate(row.nextExpiry.expiry) : '—',
        ]),
      },
      {
        kind: 'table',
        title: 'Lotes vencendo em 60 dias',
        head: ['Item', 'Lote', 'Validade', 'Saldo', 'Situação'],
        align: ['left', 'left', 'left', 'right', 'left'],
        body: position.expiring.map((entry) => [
          entry.item.name,
          entry.lot.lot,
          formatDate(entry.lot.expiry),
          formatQuantity(entry.lot.quantity, entry.item.unit),
          expiryLabel(entry.daysLeft),
        ]),
      },
    ],
  }
}


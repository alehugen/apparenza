import { periodKey, type Period } from '@/shared/domain/period'
import { change } from '@/shared/domain/ratio'
import {
  formatCurrency,
  formatInteger,
  formatLongDate,
  formatMonth,
  formatPercent,
  formatPreviousMonth,
  formatShortDay,
} from '@/shared/lib/format'
import type { PdfReport } from '@/shared/lib/pdf'
import type { TableModel } from '@/shared/lib/table'
import { dayLabel, dayTicks, type ColumnDatum } from '@/shared/ui/column-chart'
import type { RankedBarRow } from '@/shared/ui/ranked-bars'
import type { StatIndicator } from '@/shared/ui/stat-tile'
import type { SalesOverview } from '../application/getSalesOverview'
import type { SalesBucket } from '../domain/salesSummary'
import type { Granularity } from './stores/salesStore'

export const selectedSeller = (overview: SalesOverview) =>
  overview.sellers.find((seller) => seller.code === overview.sellerCode) ?? null

export const comparedTo = (overview: SalesOverview) => formatPreviousMonth(overview.period)

/** O que a tela e o PDF mostram do Comercial: um lugar só para os rótulos e formatos. */
export function salesIndicators(overview: SalesOverview): StatIndicator[] {
  const { summary, previous } = overview
  const seller = selectedSeller(overview)
  return [
    {
      label: seller ? `Vendas de ${seller.name}` : 'Vendas',
      value: formatInteger(summary.sales),
      caption:
        summary.cancelled.sales > 0 ? `Sem contar ${formatInteger(summary.cancelled.sales)} canceladas` : 'Nenhuma venda cancelada',
      change: change(summary.sales, previous?.sales),
      higherIsBetter: true,
    },
    {
      label: 'Ticket médio',
      value: summary.averageTicket !== null ? formatCurrency(summary.averageTicket) : '—',
      caption: 'Faturamento ÷ vendas',
      change: change(summary.averageTicket, previous?.averageTicket),
      higherIsBetter: true,
    },
    {
      label: 'Faturamento',
      value: formatCurrency(summary.revenue, { compact: true }),
      caption: summary.agreement.sales > 0 ? `${formatCurrency(summary.agreement.revenue, { compact: true })} em convênio` : undefined,
      change: change(summary.revenue, previous?.revenue),
      higherIsBetter: true,
    },
    {
      label: 'Recebido',
      value: formatCurrency(summary.paid.revenue, { compact: true }),
      caption: `${formatCurrency(summary.pending.revenue, { compact: true })} pendentes em ${formatInteger(summary.pending.sales)} vendas`,
      change: change(summary.paid.revenue, previous?.paid.revenue),
      higherIsBetter: true,
    },
    {
      label: 'Perdido em cancelamentos',
      value: formatCurrency(summary.cancelled.revenue, { compact: true }),
      caption:
        summary.cancellationRate !== null
          ? `${formatInteger(summary.cancelled.sales)} vendas, ${formatPercent(summary.cancellationRate)} do total`
          : undefined,
      change: change(summary.cancelled.revenue, previous?.cancelled.revenue),
      higherIsBetter: false,
    },
  ]
}

export const bucketsOf = (overview: SalesOverview, granularity: Granularity) =>
  granularity === 'day' ? overview.daily : overview.weekly

export const bucketLabel = (bucket: SalesBucket, granularity: Granularity) =>
  granularity === 'day' ? formatLongDate(bucket.start) : `Semana de ${formatShortDay(bucket.start)} a ${formatShortDay(bucket.end)}`

export const trendColumns = (overview: SalesOverview, granularity: Granularity): ColumnDatum[] =>
  bucketsOf(overview, granularity).map((bucket) => ({
    tick: granularity === 'day' ? dayLabel(bucket.start) : `${dayLabel(bucket.start)}–${dayLabel(bucket.end)}`,
    value: bucket.sales,
    title: bucket.sales > 0 ? `${formatInteger(bucket.sales)} vendas` : 'Sem vendas',
    subtitle: bucketLabel(bucket, granularity),
    detail: bucket.sales > 0 ? formatCurrency(bucket.revenue) : undefined,
  }))

export const trendTicks = (overview: SalesOverview, granularity: Granularity) =>
  granularity === 'day' ? dayTicks(overview.daily.length) : undefined

export const sellerRows = (overview: SalesOverview): RankedBarRow[] =>
  overview.sellers.map((seller) => ({
    key: seller.code,
    label: seller.name,
    value: seller.sales,
    display: formatInteger(seller.sales),
    detail: [
      formatCurrency(seller.revenue),
      seller.averageTicket !== null ? `ticket de ${formatCurrency(seller.averageTicket)}` : null,
      seller.cancelled.sales > 0 ? `${formatInteger(seller.cancelled.sales)} canceladas` : null,
    ]
      .filter(Boolean)
      .join(', '),
  }))

export const bucketTable = (overview: SalesOverview, granularity: Granularity): TableModel => ({
  head: [granularity === 'day' ? 'Dia' : 'Semana', 'Vendas', 'Faturamento'],
  align: ['left', 'right', 'right'],
  body: bucketsOf(overview, granularity).map((bucket) => [
    bucketLabel(bucket, granularity),
    formatInteger(bucket.sales),
    formatCurrency(bucket.revenue),
  ]),
})

export const sellerTable = (overview: SalesOverview): TableModel => ({
  head: ['Vendedor', 'Vendas', 'Faturamento', 'Ticket médio', 'Canceladas'],
  align: ['left', 'right', 'right', 'right', 'right'],
  body: overview.sellers.map((item) => [
    item.name,
    formatInteger(item.sales),
    formatCurrency(item.revenue),
    item.averageTicket !== null ? formatCurrency(item.averageTicket) : '—',
    formatInteger(item.cancelled.sales),
  ]),
})

export function salesReport(
  overview: SalesOverview,
  { granularity = 'day' as Granularity, generatedAt = new Date(), demo = false } = {},
): PdfReport {
  const seller = selectedSeller(overview)
  return {
    title: 'Comercial',
    subtitle: [
      formatMonth(overview.period, { withYear: true }),
      seller?.name ?? 'todos os vendedores',
      granularity === 'day' ? 'por dia' : 'por semana',
    ].join(', '),
    generatedAt,
    demo,
    sections: [
      {
        kind: 'stats',
        items: salesIndicators(overview).map(({ label, value, caption }) => ({ label, value, caption })),
      },
      {
        kind: 'columns',
        title: granularity === 'day' ? 'Vendas por dia' : 'Vendas por semana',
        description: 'Vendas não canceladas.',
        data: trendColumns(overview, granularity),
        ticks: trendTicks(overview, granularity),
        formatAxis: formatInteger,
      },
      { kind: 'bars', title: 'Vendas por vendedor', rows: sellerRows(overview) },
      { kind: 'table', title: 'Vendedores em detalhe', ...sellerTable(overview) },
    ],
  }
}

export const salesReportFilename = (period: Period) => `comercial-${periodKey(period)}.pdf`

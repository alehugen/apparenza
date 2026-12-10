import { periodKey, type Period } from '@/shared/domain/period'
import { change } from '@/shared/domain/ratio'
import {
  formatCurrency,
  formatInteger,
  formatLongDate,
  formatMonth,
  formatMultiplier,
  formatPercent,
  formatPreviousMonth,
} from '@/shared/lib/format'
import type { PdfReport } from '@/shared/lib/pdf'
import type { TableModel } from '@/shared/lib/table'
import { dayLabel, dayTicks, type ColumnDatum } from '@/shared/ui/column-chart'
import type { RankedBarRow } from '@/shared/ui/ranked-bars'
import type { SegmentedBarPart } from '@/shared/ui/segmented-bar'
import type { StatIndicator } from '@/shared/ui/stat-tile'
import type { FinanceOverview } from '../application/getFinanceOverview'
import { compositionLabels } from './compositionLabels'

/** O que a tela e o PDF mostram do Financeiro: um lugar só para os rótulos e formatos. */
export function financeIndicators({ summary, previous }: FinanceOverview): StatIndicator[] {
  return [
    {
      label: 'Faturamento',
      value: formatCurrency(summary.revenue),
      caption: `${formatInteger(summary.sales)} vendas e ${formatInteger(summary.items)} itens (${formatInteger(summary.formulas)} fórmulas)`,
      change: change(summary.revenue, previous?.revenue),
      higherIsBetter: true,
    },
    {
      label: 'Markup',
      value: summary.markup !== null ? formatMultiplier(summary.markup) : '—',
      caption: 'Venda ÷ custo de matéria-prima',
      change: change(summary.markup, previous?.markup),
      higherIsBetter: true,
    },
    {
      label: 'Margem líquida',
      value: formatCurrency(summary.netMargin, { compact: true }),
      caption: summary.netMarginRate !== null ? `${formatPercent(summary.netMarginRate)} do faturamento` : undefined,
      change: change(summary.netMargin, previous?.netMargin),
      higherIsBetter: true,
    },
    {
      label: 'Custo de matéria-prima',
      value: formatCurrency(summary.cost, { compact: true }),
      caption: summary.revenue > 0 ? `${formatPercent(summary.cost / summary.revenue)} do faturamento` : undefined,
      change: change(summary.cost, previous?.cost),
      higherIsBetter: false,
    },
    {
      label: 'Ticket médio',
      value: summary.averageTicket !== null ? formatCurrency(summary.averageTicket) : '—',
      caption: 'Faturamento ÷ vendas',
      change: change(summary.averageTicket, previous?.averageTicket),
      higherIsBetter: true,
    },
  ]
}

export const comparedTo = (overview: FinanceOverview) => formatPreviousMonth(overview.period)

export const formatAxisCurrency = (value: number) => formatCurrency(value, { compact: true })

export const dailyColumns = (overview: FinanceOverview): ColumnDatum[] =>
  overview.daily.map((day) => ({
    tick: dayLabel(day.date),
    value: day.revenue,
    title: day.sales > 0 ? formatCurrency(day.revenue) : 'Sem vendas',
    subtitle: formatLongDate(day.date),
    detail: day.sales > 0 ? `${formatInteger(day.sales)} vendas` : undefined,
  }))

export const compositionParts = (overview: FinanceOverview): SegmentedBarPart[] =>
  overview.composition.map((part) => ({
    key: part.key,
    share: part.share,
    amount: formatCurrency(part.value, { compact: true }),
    ...compositionLabels[part.key],
  }))

export const dailyTicks = (overview: FinanceOverview) => dayTicks(overview.daily.length)

export const dailyTable = (overview: FinanceOverview): TableModel => ({
  head: ['Dia', 'Faturamento', 'Vendas'],
  align: ['left', 'right', 'right'],
  body: overview.daily.map((day) => [dayLabel(day.date), formatCurrency(day.revenue), formatInteger(day.sales)]),
})

export const compositionTable = (overview: FinanceOverview): TableModel => ({
  head: ['Parte', 'Valor', 'Fatia'],
  align: ['left', 'right', 'right'],
  body: overview.composition.map((part) => [
    compositionLabels[part.key].label,
    formatCurrency(part.value),
    formatPercent(part.share),
  ]),
})

export const channelTable = (overview: FinanceOverview): TableModel => ({
  head: ['Canal', 'Faturamento', 'Vendas', 'Participação'],
  align: ['left', 'right', 'right', 'right'],
  body: overview.channels.map((channel) => [
    channel.channel,
    formatCurrency(channel.revenue),
    formatInteger(channel.sales),
    formatPercent(channel.share, 2),
  ]),
})

export const channelRows = (overview: FinanceOverview): RankedBarRow[] =>
  overview.channels.map((channel) => ({
    label: channel.channel,
    value: channel.revenue,
    display: formatPercent(channel.share, channel.share < 0.01 ? 2 : 1),
    detail: `${formatCurrency(channel.revenue)} em ${formatInteger(channel.sales)} vendas`,
  }))

export function financeReport(overview: FinanceOverview, { generatedAt = new Date(), demo = false } = {}): PdfReport {
  const vs = comparedTo(overview)
  return {
    title: 'Financeiro',
    subtitle: `${formatMonth(overview.period, { withYear: true })}, comparado com ${vs}`,
    generatedAt,
    demo,
    sections: [
      {
        kind: 'stats',
        items: financeIndicators(overview).map((indicator) => ({
          label: indicator.label,
          value: indicator.value,
          caption: indicator.caption,
        })),
      },
      {
        kind: 'columns',
        title: 'Faturamento por dia',
        data: dailyColumns(overview),
        ticks: dailyTicks(overview),
        formatAxis: formatAxisCurrency,
      },
      {
        kind: 'segments',
        title: 'Para onde vai o faturamento',
        description: 'Cada parte como fração do faturamento do mês.',
        parts: compositionParts(overview),
      },
      {
        kind: 'bars',
        title: 'Faturamento por canal',
        rows: channelRows(overview),
      },
      { kind: 'table', title: 'Canais em detalhe', ...channelTable(overview) },
    ],
  }
}

export const financeReportFilename = (period: Period) => `financeiro-${periodKey(period)}.pdf`

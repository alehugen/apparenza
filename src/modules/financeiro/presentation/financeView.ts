import { periodKey, previousPeriod, type Period } from '@/shared/domain/period'
import { formatCurrency, formatInteger, formatLongDate, formatMonth, formatMultiplier, formatPercent } from '@/shared/lib/format'
import type { PdfReport } from '@/shared/lib/pdf'
import { dayLabel, dayTicks, type ColumnDatum } from '@/shared/ui/column-chart'
import type { RankedBarRow } from '@/shared/ui/ranked-bars'
import type { SegmentedBarPart } from '@/shared/ui/segmented-bar'
import type { FinanceOverview } from '../application/getFinanceOverview'
import { change } from '../domain/financeSummary'
import { compositionLabels } from './compositionLabels'

/** O que a tela e o PDF mostram do Financeiro: um lugar só para os rótulos e formatos. */
export interface Indicator {
  label: string
  value: string
  caption?: string
  change: number | null
  higherIsBetter: boolean
}

export function financeIndicators({ summary, previous }: FinanceOverview): Indicator[] {
  const changeOf = (now: number | null, before: number | null | undefined) =>
    now === null || before == null ? null : change(now, before)
  return [
    {
      label: 'Faturamento',
      value: formatCurrency(summary.revenue),
      caption: `${formatInteger(summary.sales)} vendas e ${formatInteger(summary.items)} itens (${formatInteger(summary.formulas)} fórmulas)`,
      change: changeOf(summary.revenue, previous?.revenue),
      higherIsBetter: true,
    },
    {
      label: 'Markup',
      value: summary.markup !== null ? formatMultiplier(summary.markup) : '—',
      caption: 'Venda ÷ custo de matéria-prima',
      change: changeOf(summary.markup, previous?.markup),
      higherIsBetter: true,
    },
    {
      label: 'Margem líquida',
      value: formatCurrency(summary.netMargin, { compact: true }),
      caption: summary.netMarginRate !== null ? `${formatPercent(summary.netMarginRate)} do faturamento` : undefined,
      change: changeOf(summary.netMargin, previous?.netMargin),
      higherIsBetter: true,
    },
    {
      label: 'Custo de matéria-prima',
      value: formatCurrency(summary.cost, { compact: true }),
      caption: summary.revenue > 0 ? `${formatPercent(summary.cost / summary.revenue)} do faturamento` : undefined,
      change: changeOf(summary.cost, previous?.cost),
      higherIsBetter: false,
    },
    {
      label: 'Ticket médio',
      value: summary.averageTicket !== null ? formatCurrency(summary.averageTicket) : '—',
      caption: 'Faturamento ÷ vendas',
      change: changeOf(summary.averageTicket, previous?.averageTicket),
      higherIsBetter: true,
    },
  ]
}

export const comparedTo = (overview: FinanceOverview) => formatMonth(previousPeriod(overview.period))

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
        ticks: dayTicks(overview.daily.length),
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
      {
        kind: 'table',
        title: 'Canais em detalhe',
        head: ['Canal', 'Faturamento', 'Vendas', 'Participação'],
        align: ['left', 'right', 'right', 'right'],
        body: overview.channels.map((channel) => [
          channel.channel,
          formatCurrency(channel.revenue),
          formatInteger(channel.sales),
          formatPercent(channel.share, 2),
        ]),
      },
    ],
  }
}

export const financeReportFilename = (period: Period) => `financeiro-${periodKey(period)}.pdf`

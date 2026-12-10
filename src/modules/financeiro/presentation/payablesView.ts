import { daysBetween } from '@/shared/domain/date'
import type { CsvCell } from '@/shared/lib/csv'
import { formatCurrency, formatDate, formatInteger, formatPercent, formatShortDay, plural } from '@/shared/lib/format'
import type { PdfReport } from '@/shared/lib/pdf'
import type { TableModel } from '@/shared/lib/table'
import type { ColumnDatum } from '@/shared/ui/column-chart'
import type { RankedBarRow } from '@/shared/ui/ranked-bars'
import type { ChartColor } from '@/shared/lib/chartColors'
import type { SegmentedBarPart } from '@/shared/ui/segmented-bar'
import type { StatIndicator } from '@/shared/ui/stat-tile'
import type { PaymentSchedule } from '../application/paymentSchedule'
import type { Payable } from '../domain/payable'
import type { DueWindow } from '../domain/paymentSchedule'

export const windowLabels: Record<DueWindow, string> = {
  overdue: 'Vencidas',
  next7: 'Próximos 7 dias',
  next30: 'Próximos 30 dias',
  all: 'Tudo em aberto',
}

/** A cor segue a conta, nunca a posição: um filtro não repinta quem sobra (skill dataviz). */
const ACCOUNT_COLORS: Record<string, ChartColor> = {
  'Matéria-prima para estoque': 'chart-1',
  'Mercadoria para revenda': 'chart-2',
  Empréstimos: 'chart-3',
  Impostos: 'chart-4',
}

const installments = (count: number) => plural(count, 'parcela', 'parcelas')

export function payablesIndicators({ summary }: PaymentSchedule): StatIndicator[] {
  const item = (label: string, amount: number, caption: string, compact = true): StatIndicator => ({
    label,
    value: formatCurrency(amount, { compact }),
    caption,
    change: null,
    higherIsBetter: true,
  })
  return [
    item('Em aberto', summary.open.amount, installments(summary.open.count), false),
    item(
      'Vencidas',
      summary.overdue.amount,
      summary.overdue.count > 0 ? `${installments(summary.overdue.count)} em atraso` : 'Nenhuma em atraso',
    ),
    item('Vence hoje', summary.dueToday.amount, installments(summary.dueToday.count)),
    item('Próximos 7 dias', summary.next7.amount, installments(summary.next7.count)),
    item('Próximos 30 dias', summary.next30.amount, installments(summary.next30.count)),
  ]
}

/** Situação da parcela, para o selo da agenda; vazio quando ainda vai vencer. */
export function dueLabel(payable: Payable, today: string) {
  const late = daysBetween(payable.dueDate, today)
  if (late > 1) return `Venceu há ${late} dias`
  if (late === 1) return 'Venceu ontem'
  return late === 0 ? 'Vence hoje' : ''
}

export const installmentLabel = (payable: Payable) => `NF ${payable.invoice}, parcela ${payable.installment}`

export const weeklyColumns = ({ weekly }: PaymentSchedule): ColumnDatum[] =>
  weekly.map((week) => ({
    tick: `${Number(week.start.slice(8))}/${Number(week.start.slice(5, 7))}`,
    value: week.amount,
    title: week.count > 0 ? formatCurrency(week.amount) : 'Nada a pagar',
    subtitle: `Semana de ${formatShortDay(week.start)} a ${formatShortDay(week.end)}`,
    detail: week.count > 0 ? installments(week.count) : undefined,
  }))

export const accountParts = ({ byAccount }: PaymentSchedule): SegmentedBarPart[] =>
  byAccount.map((row) => ({
    key: row.label,
    label: row.label,
    share: row.share,
    amount: formatCurrency(row.amount, { compact: true }),
    color: ACCOUNT_COLORS[row.label] ?? 'chart-5',
  }))

export const supplierRows = ({ bySupplier }: PaymentSchedule): RankedBarRow[] =>
  bySupplier.map((row) => ({
    label: row.label,
    value: row.amount,
    display: formatCurrency(row.amount, { compact: true }),
    detail: `${installments(row.count)}, ${formatPercent(row.share)} do total em aberto`,
  }))

export const weeklyTable = ({ weekly }: PaymentSchedule): TableModel => ({
  head: ['Semana', 'Parcelas', 'Valor'],
  align: ['left', 'right', 'right'],
  body: weekly.map((week) => [
    `${formatShortDay(week.start)} a ${formatShortDay(week.end)}`,
    formatInteger(week.count),
    formatCurrency(week.amount),
  ]),
})

const shareTable = (title: string, rows: PaymentSchedule['byAccount']): TableModel => ({
  head: [title, 'Parcelas', 'Valor', 'Fatia'],
  align: ['left', 'right', 'right', 'right'],
  body: rows.map((row) => [row.label, formatInteger(row.count), formatCurrency(row.amount), formatPercent(row.share)]),
})

export const accountTable = (schedule: PaymentSchedule) => shareTable('Conta', schedule.byAccount)
export const supplierTable = (schedule: PaymentSchedule) => shareTable('Fornecedor', schedule.bySupplier)

const agendaRows = (schedule: PaymentSchedule) => schedule.agenda.flatMap((day) => day.items)

export function payablesCsv(schedule: PaymentSchedule): CsvCell[][] {
  return [
    ['Vencimento', 'Situação', 'Fornecedor', 'Conta', 'Filial', 'Fatura', 'Parcela', 'Valor (R$)', 'Observação'],
    ...agendaRows(schedule).map((payable) => [
      formatDate(payable.dueDate),
      dueLabel(payable, schedule.today) || 'A vencer',
      payable.supplier,
      payable.account,
      payable.branch,
      payable.invoice,
      payable.installment,
      Math.round(payable.amount * 100) / 100,
      payable.note ?? '',
    ]),
  ]
}

export const payablesCsvFilename = (today: string) => `agenda-pagamentos-${today}.csv`

export function payablesReport(schedule: PaymentSchedule, { generatedAt = new Date(), demo = false } = {}): PdfReport {
  const { filters } = schedule
  return {
    title: 'Agenda de pagamentos',
    subtitle: [
      `Posição de ${formatDate(schedule.today)}`,
      windowLabels[filters.window].toLowerCase(),
      filters.branch ?? 'todas as filiais',
      filters.account ?? 'todas as contas',
    ].join(', '),
    generatedAt,
    demo,
    sections: [
      { kind: 'stats', items: payablesIndicators(schedule).map(({ label, value, caption }) => ({ label, value, caption })) },
      {
        kind: 'columns',
        title: 'A pagar por semana',
        description: 'Parcelas a vencer, da semana atual em diante. As vencidas não entram.',
        data: weeklyColumns(schedule),
        formatAxis: (value) => formatCurrency(value, { compact: true }),
      },
      { kind: 'segments', title: 'Em aberto por conta', parts: accountParts(schedule) },
      { kind: 'bars', title: 'Maiores fornecedores', rows: supplierRows(schedule) },
      {
        kind: 'table',
        title: `Agenda: ${windowLabels[filters.window].toLowerCase()}`,
        head: ['Vencimento', 'Fornecedor', 'Conta', 'Filial', 'Fatura', 'Valor', 'Situação'],
        align: ['left', 'left', 'left', 'left', 'left', 'right', 'left'],
        body: agendaRows(schedule).map((payable) => [
          formatDate(payable.dueDate),
          payable.supplier,
          payable.account,
          payable.branch,
          installmentLabel(payable),
          formatCurrency(payable.amount),
          dueLabel(payable, schedule.today) || 'A vencer',
        ]),
      },
    ],
  }
}

export const payablesReportFilename = (today: string) => `agenda-pagamentos-${today}.pdf`

import { buildPaymentSchedule } from '../application/paymentSchedule'
import type { Payable } from '../domain/payable'
import {
  accountParts,
  dueLabel,
  payablesCsv,
  payablesCsvFilename,
  payablesIndicators,
  payablesReport,
  payablesReportFilename,
  weeklyColumns,
} from './payablesView'

const today = '2026-12-09'
const payable = (id: string, dueDate: string, overrides: Partial<Payable> = {}): Payable => ({
  id,
  branch: 'Biolife',
  supplier: 'Alfa',
  account: 'Matéria-prima para estoque',
  invoice: '112172',
  installment: 2,
  dueDate,
  amount: 100,
  ...overrides,
})
const payables = [
  payable('a', '2026-12-04'),
  payable('b', today, { account: 'Impostos', supplier: 'Receita' }),
  payable('c', '2026-12-15', { note: 'Parcelamento: 70 de 99' }),
]
const schedule = (window: 'all' | 'next30' = 'all', account: string | null = null) =>
  buildPaymentSchedule(payables, today, { window, branch: null, account })

describe('payablesView', () => {
  it('monta os indicadores da posição de hoje', () => {
    const indicators = payablesIndicators(schedule())

    expect(indicators.map((i) => [i.label, i.caption])).toEqual([
      ['Em aberto', '3 parcelas'],
      ['Vencidas', '1 parcela em atraso'],
      ['Vence hoje', '1 parcela'],
      ['Próximos 7 dias', '2 parcelas'],
      ['Próximos 30 dias', '2 parcelas'],
    ])
  })

  it('descreve a situação de cada parcela', () => {
    expect(dueLabel(payables[0]!, today)).toBe('Venceu há 5 dias')
    expect(dueLabel(payable('x', '2026-12-08'), today)).toBe('Venceu ontem')
    expect(dueLabel(payables[1]!, today)).toBe('Vence hoje')
    expect(dueLabel(payables[2]!, today)).toBe('')
  })

  it('a cor de cada conta é fixa, mesmo com filtro', () => {
    expect(accountParts(schedule()).map((p) => [p.label, p.color])).toEqual([
      ['Matéria-prima para estoque', 'chart-1'],
      ['Impostos', 'chart-4'],
    ])
    expect(accountParts(schedule('all', 'Impostos')).map((p) => p.color)).toEqual(['chart-4'])
  })

  it('rotula as semanas pelo início', () => {
    const columns = weeklyColumns(schedule())

    expect(columns[0]).toMatchObject({ tick: '7/12', subtitle: 'Semana de 7 de dez. a 13 de dez.', detail: '1 parcela' })
    expect(columns[2]!.title).toBe('Nada a pagar')
  })

  it('exporta a agenda da janela em CSV', () => {
    const rows = payablesCsv(schedule('next30'))

    expect(rows[0]).toEqual(['Vencimento', 'Situação', 'Fornecedor', 'Conta', 'Filial', 'Fatura', 'Parcela', 'Valor (R$)', 'Observação'])
    expect(rows.slice(1).map((row) => row[0])).toEqual(['09/12/2026', '15/12/2026'])
    expect(rows[2]).toContain('Parcelamento: 70 de 99')
    expect(payablesCsvFilename(today)).toBe('agenda-pagamentos-2026-12-09.csv')
  })

  it('monta o relatório PDF com a posição e os filtros', () => {
    const report = payablesReport(schedule('next30', 'Impostos'), { demo: true })

    expect(report.title).toBe('Agenda de pagamentos')
    expect(report.subtitle).toBe('Posição de 09/12/2026, próximos 30 dias, todas as filiais, Impostos')
    expect(report.sections.map((s) => s.kind)).toEqual(['stats', 'columns', 'segments', 'bars', 'table'])
    expect(payablesReportFilename(today)).toBe('agenda-pagamentos-2026-12-09.pdf')
  })
})

import { ok } from '@/shared/domain/result'
import { getFinanceOverview, type FinanceOverview } from '../application/getFinanceOverview'
import type { SaleItem } from '../domain/saleItem'
import { financeIndicators, financeReport, financeReportFilename } from './financeView'

const item = (date: string, price: number, channel = 'WhatsApp'): SaleItem => ({
  saleId: price,
  date,
  channel,
  kind: 'formula',
  cost: price / 4,
  fixedCost: 10,
  additional: 5,
  price,
})

async function overview(): Promise<FinanceOverview> {
  const months: Record<number, SaleItem[]> = {
    10: [item('2026-10-02', 200)],
    11: [item('2026-11-03', 300), item('2026-11-04', 100, 'Balcão')],
  }
  const result = await getFinanceOverview({ saleItems: async ({ month }) => ok(months[month] ?? []) }, { year: 2026, month: 11 })
  if (!result.ok) throw new Error()
  return result.value
}

describe('financeView', () => {
  it('monta os indicadores na ordem do painel, com faturamento primeiro', async () => {
    const indicators = financeIndicators(await overview())

    expect(indicators.map((i) => i.label)).toEqual(['Faturamento', 'Markup', 'Margem líquida', 'Custo de matéria-prima', 'Ticket médio'])
    expect(indicators[0]!.change).toBeCloseTo(1)
    expect(indicators.find((i) => i.label === 'Custo de matéria-prima')?.higherIsBetter).toBe(false)
  })

  it('monta o relatório PDF com o mês, os indicadores, os gráficos e as tabelas', async () => {
    const report = financeReport(await overview(), { generatedAt: new Date(2026, 11, 9), demo: true })

    expect(report.title).toBe('Financeiro')
    expect(report.subtitle).toBe('Novembro de 2026, comparado com outubro')
    expect(report.demo).toBe(true)
    expect(report.sections.map((s) => s.kind)).toEqual(['stats', 'columns', 'segments', 'bars', 'table'])
  })

  it('nomeia o arquivo pelo mês', () => {
    expect(financeReportFilename({ year: 2026, month: 11 })).toBe('financeiro-2026-11.pdf')
  })
})

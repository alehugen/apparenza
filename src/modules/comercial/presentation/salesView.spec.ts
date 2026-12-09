import { ok } from '@/shared/domain/result'
import { getSalesOverview, type SalesOverview } from '../application/getSalesOverview'
import type { Sale } from '../domain/sale'
import { salesIndicators, salesReport, salesReportFilename, trendColumns } from './salesView'

const ana = { code: 124, name: 'Ana' }
const sale = (id: number, date: string, value: number, cancelled = false): Sale => ({
  id,
  date,
  seller: ana,
  payment: 'pago',
  cancelled,
  value,
})

async function overview(sellerCode: number | null = null): Promise<SalesOverview> {
  const months: Record<number, Sale[]> = {
    10: [sale(1, '2026-10-05', 100)],
    11: [sale(2, '2026-11-03', 100), sale(3, '2026-11-10', 300), sale(4, '2026-11-10', 50, true)],
  }
  const result = await getSalesOverview({ sales: async ({ month }) => ok(months[month] ?? []) }, { year: 2026, month: 11 }, sellerCode)
  if (!result.ok) throw new Error()
  return result.value
}

describe('salesView', () => {
  it('monta os indicadores, com a perda em cancelamentos como alta ruim', async () => {
    const indicators = salesIndicators(await overview())

    expect(indicators.map((i) => i.label)).toEqual(['Vendas', 'Ticket médio', 'Faturamento', 'Recebido', 'Perdido em cancelamentos'])
    expect(indicators[0]).toMatchObject({ value: '2', change: 1 })
    expect(indicators[4]!.higherIsBetter).toBe(false)
  })

  it('o indicador principal nomeia o vendedor filtrado', async () => {
    expect(salesIndicators(await overview(124))[0]!.label).toBe('Vendas de Ana')
  })

  it('monta as colunas por dia ou por semana', async () => {
    const data = await overview()

    expect(trendColumns(data, 'day')).toHaveLength(30)
    expect(trendColumns(data, 'week')[0]!.tick).toBe('1–1')
    expect(trendColumns(data, 'week')[2]!.subtitle).toBe('Semana de 9 de nov. a 15 de nov.')
  })

  it('monta o relatório PDF com os filtros no subtítulo', async () => {
    const report = salesReport(await overview(124), { granularity: 'week', demo: true })

    expect(report.title).toBe('Comercial')
    expect(report.subtitle).toBe('Novembro de 2026, Ana, por semana')
    expect(report.sections.map((s) => s.kind)).toEqual(['stats', 'columns', 'bars', 'table'])
  })

  it('nomeia o arquivo pelo mês', () => {
    expect(salesReportFilename({ year: 2026, month: 11 })).toBe('comercial-2026-11.pdf')
  })
})

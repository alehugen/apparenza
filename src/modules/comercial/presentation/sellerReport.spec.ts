import type { SellerPerformance } from '../domain/salesSummary'
import { sellerReport, sellerReportFilename } from './sellerReport'

const sellers: SellerPerformance[] = [
  { code: 124, name: 'Ana', sales: 3, revenue: 750.5, averageTicket: 250.1666, share: 0.75, cancelled: { sales: 1, revenue: 40 } },
  { code: 243, name: 'Bia', sales: 1, revenue: 100, averageTicket: 100, share: 0.25, cancelled: { sales: 0, revenue: 0 } },
]

describe('sellerReport', () => {
  it('monta o ranking com cabeçalho e valores arredondados', () => {
    expect(sellerReport(sellers)).toEqual([
      ['Posição', 'Código', 'Vendedor', 'Vendas', 'Faturamento (R$)', 'Ticket médio (R$)', 'Participação (%)', 'Canceladas', 'Valor cancelado (R$)'],
      [1, 124, 'Ana', 3, 750.5, 250.17, 75, 1, 40],
      [2, 243, 'Bia', 1, 100, 100, 25, 0, 0],
    ])
  })

  it('nomeia o arquivo pelo mês', () => {
    expect(sellerReportFilename({ year: 2026, month: 3 })).toBe('vendas-por-vendedor-2026-03.csv')
  })
})

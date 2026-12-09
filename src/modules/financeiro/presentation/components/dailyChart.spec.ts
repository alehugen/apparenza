import { dayLabel, dayTicks, tooltipHtml } from './dailyChart'

describe('dailyChart', () => {
  it('rotula o dia pelo número', () => {
    expect(dayLabel('2026-11-03')).toBe('3')
  })

  it('marca no eixo o dia 1 e de 5 em 5 dias', () => {
    expect(dayTicks(30)).toEqual([0, 4, 9, 14, 19, 24, 29])
  })

  it('monta o tooltip com valor em destaque e a data por extenso', () => {
    const html = tooltipHtml({ date: '2026-11-03', revenue: 25_430.5, sales: 112 })

    expect(html).toContain('R$')
    expect(html).toContain('25.430,50')
    expect(html).toContain('terça-feira, 3 de novembro')
    expect(html).toContain('112 vendas')
  })

  it('dia sem venda diz isso no tooltip', () => {
    expect(tooltipHtml({ date: '2026-11-01', revenue: 0, sales: 0 })).toContain('Sem vendas')
  })
})

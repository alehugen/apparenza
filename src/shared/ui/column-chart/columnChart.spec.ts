import { dayLabel, dayTicks, tooltipHtml } from './columnChart'

describe('columnChart', () => {
  it('rotula o dia pelo número', () => {
    expect(dayLabel('2026-11-03')).toBe('3')
  })

  it('marca no eixo o dia 1 e de 5 em 5 dias', () => {
    expect(dayTicks(30)).toEqual([0, 4, 9, 14, 19, 24, 29])
  })

  it('monta o tooltip com o valor em destaque e o contexto abaixo', () => {
    const html = tooltipHtml({ tick: '3', value: 1, title: 'R$ 25.430,50', subtitle: 'terça-feira, 3 de novembro', detail: '112 vendas' })

    expect(html).toMatch(/<strong[^>]*>R\$ 25\.430,50<\/strong>/)
    expect(html).toContain('terça-feira, 3 de novembro')
    expect(html).toContain('112 vendas')
  })

  it('escapa o texto do tooltip', () => {
    const html = tooltipHtml({ tick: '1', value: 1, title: '<b>x</b>', subtitle: 'a & b' })

    expect(html).toContain('&lt;b&gt;x&lt;/b&gt;')
    expect(html).toContain('a &amp; b')
  })
})

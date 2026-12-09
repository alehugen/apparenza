import { mount } from '@vue/test-utils'
import RankedBars from './RankedBars.vue'

const rows = [
  { label: 'WhatsApp', value: 560_000, display: '85%', detail: 'R$ 560 mil · 2.400 vendas' },
  { label: 'Balcão', value: 40_000, display: '6%', detail: 'R$ 40 mil · 180 vendas' },
]

describe('RankedBars', () => {
  it('desenha uma linha por item, com a barra proporcional ao maior', () => {
    const wrapper = mount(RankedBars, { props: { rows, label: 'Vendas por canal' } })
    const items = wrapper.findAll('li')

    expect(items).toHaveLength(2)
    expect(items[0]!.text()).toContain('WhatsApp')
    expect(items[0]!.text()).toContain('85%')
    const widths = wrapper.findAll('[data-test="bar"]').map((bar) => parseFloat((bar.element as HTMLElement).style.width))
    expect(widths[0]).toBe(100)
    expect(widths[1]).toBeCloseTo((40_000 / 560_000) * 100, 3)
  })

  it('cada barra tem nome acessível com o detalhe', () => {
    const wrapper = mount(RankedBars, { props: { rows, label: 'Vendas por canal' } })

    expect(wrapper.findAll('li')[1]!.attributes('aria-label')).toBe('Balcão: 6%, R$ 40 mil · 180 vendas')
  })

  it('em ênfase, só a linha destacada usa a cor da série', () => {
    const wrapper = mount(RankedBars, { props: { rows, label: 'Vendas', highlight: 'Balcão' } })
    const bars = wrapper.findAll('[data-test="bar"]')

    expect(bars[0]!.classes()).toContain('bg-chart-muted')
    expect(bars[1]!.classes()).toContain('bg-chart-1')
  })

  it('selecionável: clicar ou apertar Enter numa linha avisa qual foi', async () => {
    const wrapper = mount(RankedBars, { props: { rows: rows.map((row, index) => ({ ...row, key: index + 1 })), label: 'Vendas', selectable: true } })
    const items = wrapper.findAll('li')

    expect(items[0]!.attributes('role')).toBe('button')
    await items[0]!.trigger('click')
    await items[1]!.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('select')).toEqual([[1], [2]])
  })
})

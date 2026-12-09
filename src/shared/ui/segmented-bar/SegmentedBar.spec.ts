import { mount } from '@vue/test-utils'
import SegmentedBar from './SegmentedBar.vue'

const parts = [
  { key: 'cost', label: 'Custo', share: 0.24, amount: 'R$ 161 mil', color: 'chart-1' },
  { key: 'fixed', label: 'Custo fixo', share: 0.44, amount: 'R$ 289 mil', color: 'chart-2' },
  { key: 'additional', label: 'Adicional', share: 0.08, amount: 'R$ 56 mil', color: 'chart-3' },
  { key: 'margin', label: 'Margem', share: 0.24, amount: 'R$ 155 mil', color: 'chart-4' },
] as const

describe('SegmentedBar', () => {
  it('cada parte ocupa a sua fatia, com nome acessível', () => {
    const wrapper = mount(SegmentedBar, { props: { parts: [...parts], label: 'Composição' } })
    const blocks = wrapper.findAll('[data-test="segment"]')

    expect(blocks).toHaveLength(4)
    expect(blocks[1]!.attributes('style')).toContain('flex-grow: 0.44')
    expect(blocks[1]!.attributes('aria-label')).toBe('Custo fixo: 44%, R$ 289 mil')
  })

  it('só escreve o percentual dentro dos blocos que comportam o texto', () => {
    const wrapper = mount(SegmentedBar, { props: { parts: [...parts], label: 'Composição' } })
    const blocks = wrapper.findAll('[data-test="segment"]')

    expect(blocks[0]!.text()).toBe('24%')
    expect(blocks[2]!.text()).toBe('')
  })

  it('a legenda lista os nomes na ordem dos blocos, com os valores', () => {
    const wrapper = mount(SegmentedBar, { props: { parts: [...parts], label: 'Composição' } })
    const legend = wrapper.findAll('[data-test="legend"] li').map((li) => [
      li.get('[data-test="legend-label"]').text(),
      li.get('[data-test="legend-amount"]').text(),
    ])

    expect(legend).toEqual([
      ['Custo', 'R$ 161 mil'],
      ['Custo fixo', 'R$ 289 mil'],
      ['Adicional', 'R$ 56 mil'],
      ['Margem', 'R$ 155 mil'],
    ])
  })

  it('não desenha partes zeradas', () => {
    const wrapper = mount(SegmentedBar, {
      props: { parts: [...parts.slice(0, 3), { ...parts[3], share: 0 }], label: 'Composição' },
    })

    expect(wrapper.findAll('[data-test="segment"]')).toHaveLength(3)
  })
})

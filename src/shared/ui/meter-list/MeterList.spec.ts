import { mount } from '@vue/test-utils'
import MeterList from './MeterList.vue'

const rows = [
  { key: 'a', label: 'Cápsulas', value: 0.4, display: '12 dias', detail: 'Cápsula nº 0 limita', tone: 'ok' as const },
  { key: 'b', label: 'Semissólidos', value: 1.7, display: '0 dias', detail: 'Bisnaga acabou', tone: 'critical' as const },
  { key: 'c', label: 'Florais', value: 0.2, display: '5 dias', tone: 'warning' as const },
]

describe('MeterList', () => {
  it('desenha um medidor por linha, com a barra limitada a 100%', () => {
    const wrapper = mount(MeterList, { props: { rows, label: 'Capacidade' } })
    const fills = wrapper.findAll('[data-test="fill"]').map((fill) => (fill.element as HTMLElement).style.width)

    expect(wrapper.get('ul').attributes('aria-label')).toBe('Capacidade')
    expect(fills).toEqual(['40%', '100%', '20%'])
  })

  it('a severidade vem com cor, ícone e texto, nunca só a cor', () => {
    const wrapper = mount(MeterList, { props: { rows, label: 'Capacidade' } })
    const items = wrapper.findAll('li')

    expect(items[1]!.get('[data-test="fill"]').classes()).toContain('bg-destructive')
    expect(items[1]!.text()).toContain('Crítico')
    expect(items[2]!.text()).toContain('Atenção')
    expect(items[0]!.text()).not.toContain('Crítico')
    expect(items[1]!.attributes('aria-label')).toBe('Semissólidos: 0 dias, crítico. Bisnaga acabou')
  })
})

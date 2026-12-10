import { mount } from '@vue/test-utils'
import StatSummary from './StatSummary.vue'

const indicator = (label: string) => ({ label, value: '1', change: 0.1, higherIsBetter: true })

describe('StatSummary', () => {
  it('destaca o primeiro indicador e lista os demais, comparando com o mesmo período', () => {
    const wrapper = mount(StatSummary, {
      props: { label: 'Resumo', indicators: [indicator('Faturamento'), indicator('Markup'), indicator('Margem')], comparedTo: 'outubro' },
    })

    expect(wrapper.get('section').attributes('aria-label')).toBe('Resumo')
    expect(wrapper.get('[data-test="hero"]').text()).toContain('Faturamento')
    expect(wrapper.findAll('dl')).toHaveLength(3)
    expect(wrapper.text()).toContain('vs outubro')
  })
})

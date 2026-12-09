import { mount } from '@vue/test-utils'
import PeriodPicker from './PeriodPicker.vue'

describe('PeriodPicker', () => {
  it('mostra o mês por extenso e navega', async () => {
    const wrapper = mount(PeriodPicker, { props: { period: { year: 2026, month: 11 }, canGoNext: true } })

    expect(wrapper.get('[aria-live="polite"]').text()).toBe('Novembro de 2026')
    await wrapper.get('[aria-label="Mês anterior"]').trigger('click')
    await wrapper.get('[aria-label="Próximo mês"]').trigger('click')

    expect(wrapper.emitted('previous')).toHaveLength(1)
    expect(wrapper.emitted('next')).toHaveLength(1)
  })

  it('não deixa avançar além do mês atual', () => {
    const wrapper = mount(PeriodPicker, { props: { period: { year: 2026, month: 12 }, canGoNext: false } })

    expect(wrapper.get('[aria-label="Próximo mês"]').attributes('disabled')).toBeDefined()
  })
})

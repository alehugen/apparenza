import { mount } from '@vue/test-utils'
import StatTile from './StatTile.vue'

describe('StatTile', () => {
  it('mostra rótulo e valor', () => {
    const wrapper = mount(StatTile, { props: { label: 'Faturamento', value: 'R$ 661 mil' } })

    expect(wrapper.get('dt').text()).toBe('Faturamento')
    expect(wrapper.get('dd').text()).toContain('R$ 661 mil')
  })

  it('subir é bom: variação positiva em tom de sucesso', () => {
    const wrapper = mount(StatTile, {
      props: { label: 'Faturamento', value: 'R$ 661 mil', change: 0.042, comparedTo: 'outubro' },
    })
    const delta = wrapper.get('[data-test="delta"]')

    expect(delta.text()).toContain('+4,2%')
    expect(delta.text()).toContain('vs outubro')
    expect(delta.attributes('data-tone')).toBe('good')
  })

  it('quando subir é ruim, a alta aparece como alerta', () => {
    const wrapper = mount(StatTile, {
      props: { label: 'Custo', value: 'R$ 161 mil', change: 0.1, comparedTo: 'outubro', higherIsBetter: false },
    })

    expect(wrapper.get('[data-test="delta"]').attributes('data-tone')).toBe('bad')
  })

  it('sem base de comparação não mostra variação', () => {
    const wrapper = mount(StatTile, { props: { label: 'Faturamento', value: 'R$ 0', change: null } })

    expect(wrapper.find('[data-test="delta"]').exists()).toBe(false)
  })
})

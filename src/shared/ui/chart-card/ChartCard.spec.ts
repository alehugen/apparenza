import { mount } from '@vue/test-utils'
import ChartCard from './ChartCard.vue'

describe('ChartCard', () => {
  const mountCard = () =>
    mount(ChartCard, {
      props: { title: 'Faturamento por dia' },
      slots: { default: '<div data-test="chart">gráfico</div>', table: '<table data-test="table"></table>' },
    })

  it('mostra o gráfico e alterna para a tabela', async () => {
    const wrapper = mountCard()
    expect(wrapper.get('h2').text()).toBe('Faturamento por dia')
    expect(wrapper.find('[data-test="chart"]').exists()).toBe(true)

    await wrapper.get('[data-test="toggle-view"]').trigger('click')

    expect(wrapper.find('[data-test="chart"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="table"]').exists()).toBe(true)
    expect(wrapper.get('[data-test="toggle-view"]').text()).toContain('Ver gráfico')
  })
})

import { flushPromises, mount } from '@vue/test-utils'
import ExportButton from './ExportButton.vue'

describe('ExportButton', () => {
  it('mostra que está gerando e bloqueia novos cliques', async () => {
    let finish: () => void = () => {}
    const action = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    const wrapper = mount(ExportButton, { props: { format: 'pdf', action } })

    await wrapper.get('button').trigger('click')

    expect(wrapper.text()).toContain('Gerando PDF')
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    finish()
    await flushPromises()
    expect(wrapper.text()).toContain('Exportar PDF')
  })

  it('avisa quando falha e permite tentar de novo', async () => {
    const action = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined)
    const wrapper = mount(ExportButton, { props: { format: 'pdf', action } })

    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('Não foi possível gerar o PDF')
    expect(wrapper.get('button').text()).toContain('Tentar de novo')

    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(action).toHaveBeenCalledTimes(2)
  })

  it('repassa atributos para o botão', () => {
    const wrapper = mount(ExportButton, { props: { format: 'csv', action: () => {} }, attrs: { 'data-test': 'export', title: 'Dica' } })

    expect(wrapper.get('button').attributes('data-test')).toBe('export')
    expect(wrapper.get('button').attributes('title')).toBe('Dica')
  })

  it('exporta CSV com o rótulo certo', () => {
    expect(mount(ExportButton, { props: { format: 'csv', action: () => {} } }).text()).toContain('Exportar CSV')
  })
})

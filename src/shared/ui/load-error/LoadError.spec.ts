import { mount } from '@vue/test-utils'
import LoadError from './LoadError.vue'

describe('LoadError', () => {
  it('mostra a mensagem e pede nova tentativa', async () => {
    const wrapper = mount(LoadError, { props: { message: 'Não foi possível carregar.' } })

    await wrapper.get('button').trigger('click')

    expect(wrapper.text()).toContain('Não foi possível carregar.')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})

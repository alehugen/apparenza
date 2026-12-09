import { mount, RouterLinkStub } from '@vue/test-utils'
import PageHeader from './PageHeader.vue'

const global = { stubs: { RouterLink: RouterLinkStub } }

describe('PageHeader', () => {
  it('mostra título e descrição', () => {
    const wrapper = mount(PageHeader, { props: { title: 'Financeiro', description: 'Markup e custos' }, global })

    expect(wrapper.get('h1').text()).toBe('Financeiro')
    expect(wrapper.text()).toContain('Markup e custos')
    expect(wrapper.findComponent(RouterLinkStub).exists()).toBe(false)
  })

  it('mostra o caminho de volta quando informado', () => {
    const wrapper = mount(PageHeader, { props: { title: 'Detalhe', back: { name: 'home' } }, global })
    const link = wrapper.getComponent(RouterLinkStub)

    expect(link.props('to')).toEqual({ name: 'home' })
    expect(link.attributes('aria-label')).toBe('Voltar')
  })
})

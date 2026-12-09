import { mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { demoAccounts, useAuthStore } from '@/modules/auth'
import HomePage from './HomePage.vue'

async function mountAs(index: number) {
  localStorage.clear()
  const pinia = createPinia()
  setActivePinia(pinia)
  const account = demoAccounts[index]!
  await useAuthStore().login({ email: account.email, password: account.password })
  return mount(HomePage, { global: { plugins: [pinia], stubs: { RouterLink: RouterLinkStub } } })
}

describe('HomePage', () => {
  it('admin vê o Financeiro como módulo disponível', async () => {
    const wrapper = await mountAs(0)
    const link = wrapper.findAllComponents(RouterLinkStub)[0]!

    expect(link.props('to')).toEqual({ name: 'finance' })
    expect(link.text()).toContain('Financeiro')
  })

  it('o operacional não vê o Financeiro, mas abre o Comercial', async () => {
    const wrapper = await mountAs(1)
    const links = wrapper.findAllComponents(RouterLinkStub)

    expect(wrapper.text()).not.toContain('Financeiro')
    expect(wrapper.text()).toContain('Produção')
    expect(links.map((link) => link.props('to'))).toEqual([{ name: 'sales' }])
  })
})

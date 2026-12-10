import { mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { demoAccounts, useAuthStore } from '@/modules/auth'
import { createAppRouter } from '../router'
import HomePage from './HomePage.vue'

async function mountAs(index: number) {
  localStorage.clear()
  const pinia = createPinia()
  setActivePinia(pinia)
  const account = demoAccounts[index]!
  await useAuthStore().login({ email: account.email, password: account.password })
  // Router de verdade: quem vê cada módulo vem do meta.roles das rotas.
  const router = createAppRouter(createMemoryHistory())
  return mount(HomePage, { global: { plugins: [pinia, router], stubs: { RouterLink: RouterLinkStub } } })
}

describe('HomePage', () => {
  it('admin vê o Financeiro como módulo disponível', async () => {
    const wrapper = await mountAs(0)
    const links = wrapper.findAllComponents(RouterLinkStub)

    expect(links.map((link) => link.props('to'))).toEqual([{ name: 'finance' }, { name: 'production' }, { name: 'sales' }])
    expect(links[0]!.text()).toContain('Financeiro')
    expect(wrapper.text()).not.toContain('Em construção')
  })

  it('o operacional não vê o Financeiro, mas abre o Comercial', async () => {
    const wrapper = await mountAs(1)
    const links = wrapper.findAllComponents(RouterLinkStub)

    expect(wrapper.text()).not.toContain('Financeiro')
    expect(wrapper.text()).not.toContain('Produção')
    expect(links.map((link) => link.props('to'))).toEqual([{ name: 'sales' }])
  })
})

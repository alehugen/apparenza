import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { demoAccounts, useAuthStore } from '@/modules/auth'
import { createAppRouter } from '../router'
import { navigationPending } from '../router/navigationState'
import AppLayout from './AppLayout.vue'

const admin = demoAccounts[0]!

enableAutoUnmount(afterEach)

async function setup(path = '/') {
  localStorage.clear()
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createAppRouter(createMemoryHistory())
  await useAuthStore().login({ email: admin.email, password: admin.password })
  await router.push(path)
  const wrapper = mount(AppLayout, { global: { plugins: [pinia, router] }, slots: { default: '<p>conteúdo</p>' } })
  return { wrapper, router }
}

describe('AppLayout', () => {
  it('mostra a navegação principal e o conteúdo', async () => {
    const { wrapper } = await setup()
    const nav = wrapper.get('nav[aria-label="Principal"]')

    expect(nav.text()).toContain('Início')
    expect(nav.text()).toContain('Conta')
    expect(nav.text()).toContain('Financeiro')
    expect(nav.text()).toContain('Comercial')
    expect(nav.text()).toContain('Produção')
    expect(wrapper.get('main').text()).toContain('conteúdo')
  })

  it('volta para o login quando a sessão termina', async () => {
    const { router } = await setup()

    await useAuthStore().logout()

    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('login'), { timeout: 5000 })
  })

  it('recolhe e expande o menu lateral', async () => {
    const { wrapper } = await setup()
    const aside = () => wrapper.get('aside')
    expect(aside().attributes('data-collapsed')).toBe('false')

    await wrapper.get('[data-test="toggle-sidebar"]').trigger('click')
    expect(aside().attributes('data-collapsed')).toBe('true')
    expect(wrapper.get('[data-test="toggle-sidebar"]').text()).toContain('Expandir menu')

    await wrapper.get('[data-test="toggle-sidebar"]').trigger('click')
    expect(aside().attributes('data-collapsed')).toBe('false')
  })

  it('recolhe o menu com Ctrl+B', async () => {
    const { wrapper } = await setup()
    const before = wrapper.get('aside').attributes('data-collapsed')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', ctrlKey: true }))
    await wrapper.vm.$nextTick()

    expect(wrapper.get('aside').attributes('data-collapsed')).not.toBe(before)
  })

  it('mostra o skeleton enquanto a página carrega', async () => {
    const { wrapper } = await setup()

    navigationPending.value = true
    await wrapper.vm.$nextTick()
    expect(wrapper.get('main [role="status"]').text()).toContain('Carregando')
    expect(wrapper.get('main').text()).not.toContain('conteúdo')

    navigationPending.value = false
  })

  it('marca o módulo no menu também nas páginas internas dele', async () => {
    const { wrapper } = await setup('/financeiro/agenda')
    const current = wrapper.get('nav[aria-label="Principal"] [aria-current="page"]')

    expect(current.text()).toContain('Financeiro')
  })
})

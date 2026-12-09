import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { demoAccounts, useAuthStore } from '@/modules/auth'
import { createAppRouter } from '../router'
import AppLayout from './AppLayout.vue'

const admin = demoAccounts[0]!

async function setup() {
  localStorage.clear()
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createAppRouter(createMemoryHistory())
  await useAuthStore().login({ email: admin.email, password: admin.password })
  await router.push('/')
  const wrapper = mount(AppLayout, { global: { plugins: [pinia, router] }, slots: { default: '<p>conteúdo</p>' } })
  return { wrapper, router }
}

describe('AppLayout', () => {
  it('mostra a navegação principal e o conteúdo', async () => {
    const { wrapper } = await setup()
    const nav = wrapper.get('nav[aria-label="Principal"]')

    expect(nav.text()).toContain('Início')
    expect(nav.text()).toContain('Conta')
    expect(wrapper.get('main').text()).toContain('conteúdo')
  })

  it('volta para o login quando a sessão termina', async () => {
    const { router } = await setup()

    await useAuthStore().logout()

    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('login'), { timeout: 5000 })
  })
})

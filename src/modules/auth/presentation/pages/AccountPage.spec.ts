import { flushPromises } from '@vue/test-utils'
import { demoAccounts, useAuthStore } from '../..'
import AccountPage from './AccountPage.vue'
import { mountPage } from '@/shared/testing/mountPage'

const admin = demoAccounts[0]!

async function mountLoggedIn() {
  localStorage.clear()
  const result = await mountPage(AccountPage, { path: '/conta' })
  await useAuthStore().login({ email: admin.email, password: admin.password })
  await flushPromises()
  return result
}

describe('AccountPage', () => {
  it('mostra os dados e o papel do usuário', async () => {
    const { wrapper } = await mountLoggedIn()

    expect(wrapper.text()).toContain(admin.email)
    expect(wrapper.text()).toContain('Administrador')
  })

  it('sai e volta para o login', async () => {
    const { wrapper, router } = await mountLoggedIn()

    await wrapper.get('[data-test="logout"]').trigger('click')
    await flushPromises()

    expect(useAuthStore().user).toBeNull()
    expect(router.currentRoute.value.name).toBe('login')
  })
})

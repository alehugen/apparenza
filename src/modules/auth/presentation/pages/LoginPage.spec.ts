import { flushPromises } from '@vue/test-utils'
import { demoAccounts } from '../..'
import LoginPage from './LoginPage.vue'
import { mountPage } from '@/shared/testing/mountPage'

const admin = demoAccounts[0]!

describe('LoginPage', () => {
  beforeEach(() => localStorage.clear())

  it('em modo demonstração preenche o formulário com a conta escolhida', async () => {
    const { wrapper } = await mountPage(LoginPage, { path: '/login' })

    await wrapper.get('[data-test="demo-admin"]').trigger('click')

    expect((wrapper.get('#email').element as HTMLInputElement).value).toBe(admin.email)
    expect((wrapper.get('#password').element as HTMLInputElement).value).toBe(admin.password)
  })

  it('entra e vai para o destino pedido', async () => {
    const { wrapper, router } = await mountPage(LoginPage, { path: '/login?redirect=/financeiro' })

    await wrapper.get('#email').setValue(admin.email)
    await wrapper.get('#password').setValue(admin.password)
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/financeiro')
  })

  it('ignora destino externo e vai para o início', async () => {
    const { wrapper, router } = await mountPage(LoginPage, { path: '/login?redirect=//evil.com' })

    await wrapper.get('#email').setValue(admin.email)
    await wrapper.get('#password').setValue(admin.password)
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('home')
  })

  it('mostra o erro quando a senha está errada', async () => {
    const { wrapper, router } = await mountPage(LoginPage, { path: '/login' })

    await wrapper.get('#email').setValue(admin.email)
    await wrapper.get('#password').setValue('errada')
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(wrapper.get('[role="alert"]').text()).toContain('E-mail ou senha incorretos.')
    expect(router.currentRoute.value.name).toBe('login')
  })

  it('permite ver a senha digitada', async () => {
    const { wrapper } = await mountPage(LoginPage, { path: '/login' })

    await wrapper.get('[aria-label="Mostrar senha"]').trigger('click')

    expect(wrapper.get('#password').attributes('type')).toBe('text')
  })
})

import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { demoAccounts, useAuthStore } from '@/modules/auth'
import { createAppRouter } from './index'

const admin = demoAccounts[0]!

async function setup() {
  localStorage.clear()
  setActivePinia(createPinia())
  return createAppRouter(createMemoryHistory())
}

describe('router', () => {
  it('sem sessão manda para o login guardando o destino', async () => {
    const router = await setup()

    await router.push('/conta')

    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/conta')
  })

  it('com sessão abre o início e tira o usuário do login', async () => {
    const router = await setup()
    await useAuthStore().login({ email: admin.email, password: admin.password })

    await router.push('/')
    expect(router.currentRoute.value.name).toBe('home')

    await router.push('/login')
    expect(router.currentRoute.value.name).toBe('home')
  })

  it('mostra a página não encontrada para rota desconhecida', async () => {
    const router = await setup()
    await useAuthStore().login({ email: admin.email, password: admin.password })

    await router.push('/nao-existe')

    expect(router.currentRoute.value.name).toBe('not-found')
  })

  it('atualiza o título da aba', async () => {
    const router = await setup()

    await router.push('/login')

    expect(document.title).toBe('Entrar – Apparenza Hub')
  })
})

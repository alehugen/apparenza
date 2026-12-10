import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import type { Component } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

const Blank = { render: () => null }

/** Rotas nomeadas que as páginas usam em links, abas e redirecionamentos. */
const ROUTES: [path: string, name: string][] = [
  ['/', 'home'],
  ['/login', 'login'],
  ['/conta', 'account'],
  ['/financeiro', 'finance'],
  ['/financeiro/agenda', 'finance-payables'],
  ['/comercial', 'sales'],
  ['/producao', 'production'],
  ['/producao/laboratorio', 'production-lab'],
]

// Páginas montadas no document.body saem depois de cada teste, sem se acumular.
enableAutoUnmount(afterEach)

/**
 * Monta uma página com Pinia nova e um router em memória. Os gráficos (Unovis) viram stub:
 * o jsdom não desenha SVG. Com `waitFor`, espera o seletor aparecer (carga com atraso da demonstração).
 */
export async function mountPage(page: Component, { path = '/', waitFor }: { path?: string; waitFor?: string } = {}) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ROUTES.map(([routePath, name]) => ({ path: routePath, name, component: Blank })),
  })
  await router.push(path)
  const wrapper = mount(page, { attachTo: document.body, global: { plugins: [pinia, router], stubs: { ColumnChart: true } } })
  if (waitFor) await vi.waitFor(() => expect(wrapper.find(waitFor).exists()).toBe(true), { timeout: 4000 })
  await flushPromises()
  return { wrapper, router }
}

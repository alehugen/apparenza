import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import type { Component } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

const Blank = { render: () => null }

/** Monta uma página do módulo e espera o conteúdo principal (`[data-test="hero"]`) aparecer. */
export async function mountProductionPage(page: Component, path: string) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/producao', name: 'production', component: Blank },
      { path: '/producao/laboratorio', name: 'production-lab', component: Blank },
    ],
  })
  await router.push(path)
  const wrapper = mount(page, { attachTo: document.body, global: { plugins: [pinia, router], stubs: { ColumnChart: true } } })
  await vi.waitFor(() => expect(wrapper.find('[data-test="hero"]').exists()).toBe(true), { timeout: 4000 })
  await flushPromises()
  return wrapper
}

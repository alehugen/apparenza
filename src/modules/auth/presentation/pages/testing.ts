import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import type { Component } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

const Blank = { render: () => null }

/** Monta uma página do módulo com Pinia e um router em memória. */
export async function mountPage(page: Component, path: string) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Blank },
      { path: '/login', name: 'login', component: Blank },
      { path: '/conta', name: 'account', component: Blank },
      { path: '/financeiro', name: 'finance', component: Blank },
    ],
  })
  await router.push(path)
  const wrapper = mount(page, { global: { plugins: [pinia, router] } })
  return { wrapper, router }
}

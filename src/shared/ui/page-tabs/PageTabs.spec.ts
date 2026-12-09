import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import PageTabs from './PageTabs.vue'

const Blank = { render: () => null }

async function setup(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/financeiro', name: 'finance', component: Blank },
      { path: '/financeiro/agenda', name: 'finance-payables', component: Blank },
    ],
  })
  await router.push(path)
  return mount(PageTabs, {
    props: {
      label: 'Seções do Financeiro',
      tabs: [
        { label: 'Painel', to: { name: 'finance' } },
        { label: 'Agenda de pagamentos', to: { name: 'finance-payables' } },
      ],
    },
    global: { plugins: [router] },
  })
}

describe('PageTabs', () => {
  it('lista as seções e marca a atual', async () => {
    const wrapper = await setup('/financeiro/agenda')
    const links = wrapper.findAll('a')

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Seções do Financeiro')
    expect(links.map((link) => link.text())).toEqual(['Painel', 'Agenda de pagamentos'])
    expect(links[0]!.attributes('aria-current')).toBeUndefined()
    expect(links[1]!.attributes('aria-current')).toBe('page')
  })
})

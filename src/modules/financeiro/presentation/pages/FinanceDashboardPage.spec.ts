import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import FinanceDashboardPage from './FinanceDashboardPage.vue'

const exportReportPdf = vi.fn<(...args: unknown[]) => Promise<void>>(async () => {})
vi.mock('@/shared/lib/pdf', () => ({ exportReportPdf: (...args: unknown[]) => exportReportPdf(...args) }))

async function setup() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: { render: () => null } },
      { path: '/financeiro', name: 'finance', component: { render: () => null } },
      { path: '/financeiro/agenda', name: 'finance-payables', component: { render: () => null } },
    ],
  })
  const wrapper = mount(FinanceDashboardPage, {
    global: { plugins: [pinia, router], stubs: { ColumnChart: true } },
  })
  await vi.waitFor(() => expect(wrapper.find('[data-test="hero"]').exists()).toBe(true), { timeout: 4000 })
  await flushPromises()
  return wrapper
}

describe('FinanceDashboardPage', () => {
  it('mostra o faturamento, os indicadores e avisa que os dados são de demonstração', async () => {
    const wrapper = await setup()

    expect(wrapper.get('[data-test="hero"]').text()).toContain('Faturamento')
    expect(wrapper.get('[data-test="hero"]').text()).toContain('R$')
    expect(wrapper.text()).toContain('Markup')
    expect(wrapper.text()).toContain('×')
    expect(wrapper.text()).toContain('Margem líquida')
    expect(wrapper.text()).toContain('Dados de demonstração')
  })

  it('mostra os canais e a composição do faturamento', async () => {
    const wrapper = await setup()

    expect(wrapper.get('ul[aria-label="Faturamento por canal"]').text()).toContain('WhatsApp')
    expect(wrapper.findAll('[data-test="segment"]').length).toBeGreaterThan(0)
  })

  it('navega para o mês anterior', async () => {
    const wrapper = await setup()
    const label = () => wrapper.get('[aria-live="polite"]').text()
    const before = label()

    await wrapper.get('[aria-label="Mês anterior"]').trigger('click')
    await vi.waitFor(() => expect(label()).not.toBe(before), { timeout: 4000 })
  })

  it('exporta o painel em PDF com o nome do mês', async () => {
    const wrapper = await setup()

    await wrapper.get('[data-test="export-pdf"]').trigger('click')
    await flushPromises()

    expect(exportReportPdf).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Financeiro', demo: true }),
      expect.stringMatching(/^financeiro-\d{4}-\d{2}\.pdf$/),
    )
  })
})

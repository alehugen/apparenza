import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import FinancePayablesPage from './FinancePayablesPage.vue'

const exportReportPdf = vi.fn<(...args: unknown[]) => Promise<void>>(async () => {})
vi.mock('@/shared/lib/pdf', () => ({ exportReportPdf: (...args: unknown[]) => exportReportPdf(...args) }))
const downloadCsv = vi.fn()
vi.mock('@/shared/lib/csv', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/lib/csv')>()),
  downloadCsv: (...args: unknown[]) => downloadCsv(...args),
}))

const Blank = { render: () => null }

async function setup() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/financeiro', name: 'finance', component: Blank },
      { path: '/financeiro/agenda', name: 'finance-payables', component: FinancePayablesPage },
    ],
  })
  await router.push('/financeiro/agenda')
  const wrapper = mount(FinancePayablesPage, {
    attachTo: document.body,
    global: { plugins: [pinia, router], stubs: { ColumnChart: true } },
  })
  await vi.waitFor(() => expect(wrapper.find('[data-test="hero"]').exists()).toBe(true), { timeout: 4000 })
  await flushPromises()
  return wrapper
}

describe('FinancePayablesPage', () => {
  afterEach(() => document.body.replaceChildren())

  it('mostra o total em aberto, as abas do módulo e o aviso de dados de demonstração', async () => {
    const wrapper = await setup()

    expect(wrapper.get('[data-test="hero"]').text()).toContain('Em aberto')
    expect(wrapper.get('nav[aria-label="Seções do Financeiro"]').text()).toContain('Agenda de pagamentos')
    expect(wrapper.text()).toContain('Dados de demonstração')
  })

  it('avisa das parcelas vencidas e leva direto para elas', async () => {
    const wrapper = await setup()
    const alert = wrapper.get('[data-test="overdue-alert"]')
    expect(alert.text()).toMatch(/parcelas? vencidas?/)

    await alert.get('button').trigger('click')

    expect(wrapper.get('[data-test="agenda"]').text()).toContain('Venceu')
  })

  it('agrupa a agenda por data de vencimento', async () => {
    const wrapper = await setup()

    expect(wrapper.findAll('[data-test="agenda-day"]').length).toBeGreaterThan(1)
  })

  it('exporta a agenda em CSV e o relatório em PDF', async () => {
    const wrapper = await setup()

    await wrapper.get('[data-test="export"]').trigger('click')
    await wrapper.get('[data-test="export-pdf"]').trigger('click')
    await flushPromises()

    expect(downloadCsv).toHaveBeenCalledWith(expect.stringMatching(/^agenda-pagamentos-.+\.csv$/), expect.stringContaining('Fornecedor'))
    expect(exportReportPdf).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Agenda de pagamentos', demo: true }),
      expect.stringMatching(/^agenda-pagamentos-.+\.pdf$/),
    )
  })
})

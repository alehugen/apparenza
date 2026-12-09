import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import SalesDashboardPage from './SalesDashboardPage.vue'

const downloadCsv = vi.fn()
vi.mock('@/shared/lib/csv', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/lib/csv')>()),
  downloadCsv: (...args: unknown[]) => downloadCsv(...args),
}))

const exportReportPdf = vi.fn<(...args: unknown[]) => Promise<void>>(async () => {})
vi.mock('@/shared/lib/pdf', () => ({ exportReportPdf: (...args: unknown[]) => exportReportPdf(...args) }))

async function setup() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', name: 'home', component: { render: () => null } }],
  })
  const wrapper = mount(SalesDashboardPage, {
    attachTo: document.body,
    global: { plugins: [pinia, router], stubs: { ColumnChart: true } },
  })
  await vi.waitFor(() => expect(wrapper.find('[data-test="hero"]').exists()).toBe(true), { timeout: 4000 })
  await flushPromises()
  return wrapper
}

describe('SalesDashboardPage', () => {
  afterEach(() => document.body.replaceChildren())

  it('mostra o total de vendas, os indicadores e a perda com cancelamentos', async () => {
    const wrapper = await setup()

    expect(wrapper.get('[data-test="hero"]').text()).toContain('Vendas')
    expect(wrapper.text()).toContain('Ticket médio')
    expect(wrapper.text()).toContain('Recebido')
    expect(wrapper.text()).toContain('Perdido em cancelamentos')
    expect(wrapper.text()).toContain('Dados de demonstração')
  })

  it('clicar num vendedor do ranking filtra o painel, e clicar de novo volta para todos', async () => {
    const wrapper = await setup()
    const firstSeller = () => wrapper.get('ul[aria-label="Vendas por vendedor"] li')
    const name = firstSeller().text().split(/\d/)[0]!.trim()

    await firstSeller().trigger('click')
    await vi.waitFor(() => expect(wrapper.get('[data-test="hero"]').text()).toContain(name), { timeout: 4000 })

    await firstSeller().trigger('click')
    await vi.waitFor(() => expect(wrapper.get('[data-test="hero"]').text()).not.toContain(name), { timeout: 4000 })
  })

  it('alterna o gráfico entre dia e semana', async () => {
    const wrapper = await setup()
    expect(wrapper.text()).toContain('Vendas por dia')

    await wrapper.get('[aria-label="Agrupar por semana"]').trigger('click')

    expect(wrapper.text()).toContain('Vendas por semana')
  })

  it('exporta o ranking de vendedores em CSV', async () => {
    const wrapper = await setup()

    await wrapper.get('[data-test="export"]').trigger('click')

    expect(downloadCsv).toHaveBeenCalledWith(expect.stringMatching(/^vendas-por-vendedor-\d{4}-\d{2}\.csv$/), expect.stringContaining('Vendedor'))
  })

  it('exporta o painel em PDF com os filtros aplicados', async () => {
    const wrapper = await setup()

    await wrapper.get('[data-test="export-pdf"]').trigger('click')
    await flushPromises()

    expect(exportReportPdf).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Comercial', demo: true }),
      expect.stringMatching(/^comercial-\d{4}-\d{2}\.pdf$/),
    )
  })
})

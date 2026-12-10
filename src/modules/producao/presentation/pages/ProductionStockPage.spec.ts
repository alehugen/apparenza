import { flushPromises } from '@vue/test-utils'
import ProductionStockPage from './ProductionStockPage.vue'
import { mountPage } from '@/shared/testing/mountPage'

const exportReportPdf = vi.fn<(...args: unknown[]) => Promise<void>>(async () => {})
vi.mock('@/shared/lib/pdf', () => ({ exportReportPdf: (...args: unknown[]) => exportReportPdf(...args) }))
const downloadCsv = vi.fn()
vi.mock('@/shared/lib/csv', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/lib/csv')>()),
  downloadCsv: (...args: unknown[]) => downloadCsv(...args),
}))

const setup = () => mountPage(ProductionStockPage, { path: '/producao', waitFor: '[data-test="hero"]' }).then(({ wrapper }) => wrapper)
const rows = (wrapper: Awaited<ReturnType<typeof setup>>) => wrapper.findAll('[data-test="stock-row"]')

describe('ProductionStockPage', () => {
  it('mostra o que precisa de reposição, as abas e o aviso de demonstração', async () => {
    const wrapper = await setup()

    expect(wrapper.get('[data-test="hero"]').text()).toContain('Precisam de reposição')
    expect(wrapper.get('nav[aria-label="Seções da Produção"]').text()).toContain('Laboratório')
    expect(wrapper.text()).toContain('Dados de demonstração')
    expect(wrapper.get('ul[aria-label="Capacidade de cada setor com o estoque atual"]').text()).toContain('Cápsulas')
  })

  it('o aviso crítico leva para os itens que pedem atenção', async () => {
    const wrapper = await setup()
    const all = rows(wrapper).length

    await wrapper.get('[data-test="stock-alert"] button').trigger('click')

    expect(rows(wrapper).length).toBeLessThan(all)
    expect(rows(wrapper).every((row) => !row.text().includes('Em dia'))).toBe(true)
  })

  it('busca pelo nome do item', async () => {
    const wrapper = await setup()

    await wrapper.get('input[type="search"]').setValue('capsula')

    expect(rows(wrapper).length).toBeGreaterThan(0)
    expect(rows(wrapper).every((row) => row.text().toLowerCase().includes('cápsula'))).toBe(true)
  })

  it('exporta os itens em CSV e o relatório em PDF', async () => {
    const wrapper = await setup()

    await wrapper.get('[data-test="export"]').trigger('click')
    await wrapper.get('[data-test="export-pdf"]').trigger('click')
    await flushPromises()

    expect(downloadCsv).toHaveBeenCalledWith(expect.stringMatching(/^estoque-laboratorio-.+\.csv$/), expect.stringContaining('Cobertura'))
    expect(exportReportPdf).toHaveBeenCalledWith(expect.objectContaining({ title: 'Estoque do laboratório', demo: true }), expect.stringMatching(/\.pdf$/))
  })
})

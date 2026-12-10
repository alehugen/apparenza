import { flushPromises } from '@vue/test-utils'
import ProductionLabPage from './ProductionLabPage.vue'
import { mountProductionPage } from './testing'

const exportReportPdf = vi.fn<(...args: unknown[]) => Promise<void>>(async () => {})
vi.mock('@/shared/lib/pdf', () => ({ exportReportPdf: (...args: unknown[]) => exportReportPdf(...args) }))

describe('ProductionLabPage', () => {
  afterEach(() => document.body.replaceChildren())

  it('mostra a produção do mês e o uso da capacidade por setor', async () => {
    const wrapper = await mountProductionPage(ProductionLabPage, '/producao/laboratorio')

    expect(wrapper.get('[data-test="hero"]').text()).toContain('Fórmulas produzidas')
    expect(wrapper.get('ul[aria-label="Uso da capacidade por setor"]').text()).toContain('Semissólidos')
  })

  it('exporta o mês em PDF', async () => {
    const wrapper = await mountProductionPage(ProductionLabPage, '/producao/laboratorio')

    await wrapper.get('[data-test="export-pdf"]').trigger('click')
    await flushPromises()

    expect(exportReportPdf).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Produção do laboratório' }),
      expect.stringMatching(/^producao-\d{4}-\d{2}\.pdf$/),
    )
  })
})

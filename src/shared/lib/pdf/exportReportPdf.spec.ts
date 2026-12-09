import { exportReportPdf } from './exportReportPdf'

const save = vi.fn()
const renderReport = vi.fn<(...args: unknown[]) => { save: typeof save }>(() => ({ save }))
vi.mock('./renderReport', () => ({ renderReport: (...args: unknown[]) => renderReport(...args) }))

const report = { title: 'Comercial', subtitle: 'Novembro de 2026', generatedAt: new Date(), demo: false, sections: [] }

describe('exportReportPdf', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('carrega o jsPDF, desenha o relatório e baixa com o nome pedido', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('sem rede'))))

    await exportReportPdf(report, 'comercial-2026-11.pdf')

    const [rendered, libs, logo] = renderReport.mock.calls[0]!
    expect(rendered).toBe(report)
    expect(libs).toEqual({ jsPDF: expect.any(Function), autoTable: expect.any(Function) })
    // Sem rede para o logo, o relatório sai sem ele.
    expect(logo).toBeUndefined()
    expect(save).toHaveBeenCalledWith('comercial-2026-11.pdf')
  })
})

import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import type { PdfReport } from './report'
import { renderReport, sanitize } from './renderReport'

const report = (sections: PdfReport['sections']): PdfReport => ({
  title: 'Financeiro',
  subtitle: 'Novembro de 2026',
  generatedAt: new Date(2026, 11, 9, 18, 30),
  demo: true,
  sections,
})

const render = (input: PdfReport) => renderReport(input, { jsPDF, autoTable })

describe('renderReport', () => {
  it('escreve título, filtros, data e o aviso de dados de demonstração', () => {
    const text = render(report([])).output()

    expect(text).toContain('Financeiro')
    expect(text).toContain('Novembro de 2026')
    expect(text).toContain('09/12/2026')
    expect(text).toContain('Dados de demonstra')
  })

  it('desenha indicadores, gráficos e tabela', () => {
    const doc = render(
      report([
        { kind: 'stats', items: [{ label: 'Faturamento', value: 'R$ 661 mil', caption: 'vs outubro' }] },
        { kind: 'columns', title: 'Faturamento por dia', data: [{ tick: '1', value: 10 }, { tick: '2', value: 30 }], formatAxis: String },
        { kind: 'bars', title: 'Por canal', rows: [{ label: 'WhatsApp', value: 85, display: '85%' }] },
        { kind: 'segments', title: 'Composicao', parts: [{ label: 'Custo', share: 1, amount: 'R$ 1', color: 'chart-1' }] },
        { kind: 'table', title: 'Canais', head: ['Canal', 'Valor'], body: [['Balcao', 'R$ 10']] },
      ]),
    )
    const text = doc.output()

    for (const expected of ['Faturamento', 'R$ 661 mil', 'Faturamento por dia', 'WhatsApp', '85%', 'Composicao', 'Balcao']) {
      expect(text).toContain(expected)
    }
  })

  it('quebra a tabela em páginas e numera o rodapé', () => {
    const body = Array.from({ length: 120 }, (_, index) => [`Linha ${index}`, String(index)])
    const doc = render(report([{ kind: 'table', title: 'Longa', head: ['A', 'B'], body }]))
    const pages = doc.getNumberOfPages()

    expect(pages).toBeGreaterThan(1)
    expect(doc.output()).toContain(`gina ${pages} de ${pages}`)
  })
})

describe('sanitize', () => {
  it('troca caracteres que as fontes padrão do PDF não têm', () => {
    expect(sanitize('−4,2%')).toBe('-4,2%')
    expect(sanitize('R$ 10')).toBe('R$ 10')
    expect(sanitize('4,10× ação')).toBe('4,10× ação')
  })
})

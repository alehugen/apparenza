import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
// O logo de verdade (1442x350), como data URL: sem compressão ele vira ~2 MB dentro do PDF.
import logoPng from '../../../../public/brand/apparenza-logo.png?inline'
import type { PdfReport } from './report'
import { renderReport, sanitize } from './renderReport'

const report = (sections: PdfReport['sections']): PdfReport => ({
  title: 'Financeiro',
  subtitle: 'Novembro de 2026',
  generatedAt: new Date(2026, 11, 9, 18, 30),
  demo: true,
  sections,
})

// Sem compressão, para ler o texto do PDF no output().
const render = (input: PdfReport) => renderReport(input, { jsPDF, autoTable }, undefined, { compress: false })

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
        {
          kind: 'meters',
          title: 'Capacidade',
          rows: [{ label: 'Capsulas', value: 0.4, display: '12 dias', detail: 'limitado por Pote', tone: 'critical' }],
        },
      ]),
    )
    const text = doc.output()

    for (const expected of ['Faturamento', 'R$ 661 mil', 'Faturamento por dia', 'WhatsApp', '85%', 'Composicao', 'Balcao', 'Capsulas', '12 dias', 'tico: limitado por Pote']) {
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

describe('tamanho do arquivo', () => {
  it('comprime o documento e o logo', () => {
    const plain = renderReport(report([]), { jsPDF, autoTable })
    const withLogo = renderReport(report([]), { jsPDF, autoTable }, { data: logoPng, width: 1442, height: 350 })

    expect(plain.output()).toContain('/Filter /FlateDecode')
    expect(withLogo.output().length).toBeLessThan(250_000)
  })
})

describe('sanitize', () => {
  it('troca caracteres que as fontes padrão do PDF não têm', () => {
    expect(sanitize('−4,2%')).toBe('-4,2%')
    expect(sanitize('R$ 10')).toBe('R$ 10')
    expect(sanitize('4,10× ação')).toBe('4,10× ação')
  })
})

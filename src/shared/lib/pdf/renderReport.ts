import type { jsPDF as JsPDF } from 'jspdf'
import type { autoTable as AutoTable } from 'jspdf-autotable'
import type { PdfReport, PdfSection } from './report'

export interface PdfLibs {
  jsPDF: typeof JsPDF
  autoTable: typeof AutoTable
}

/** Logo em data URL (PNG) e suas dimensões em pixels. */
export interface PdfLogo {
  data: string
  width: number
  height: number
}

type Rgb = [number, number, number]

const hex = (value: string): Rgb => [1, 3, 5].map((index) => parseInt(value.slice(index, index + 2), 16)) as Rgb

/**
 * Cores do tema claro (themes.css): o PDF é sempre para papel branco.
 * Os slots de gráfico são a paleta validada com a skill dataviz.
 */
const COLORS = {
  text: hex('#392c2f'),
  muted: hex('#6b5f61'),
  border: hex('#e8dcd6'),
  track: hex('#f4ede3'),
  stripe: hex('#fbf8f3'),
  warning: hex('#9a6a12'),
  destructive: hex('#b42318'),
  label: hex('#ffffff'),
  'chart-1': hex('#a02d47'),
  'chart-2': hex('#b6770b'),
  'chart-3': hex('#008a74'),
  'chart-4': hex('#3e5fad'),
  'chart-5': hex('#8c8285'),
}

const PAGE = { width: 210, height: 297, margin: 16 }
const CONTENT = PAGE.width - PAGE.margin * 2
const FOOTER_SPACE = 12

/** As fontes padrão do PDF só têm Latin-1 (+ alguns sinais): troca o resto por equivalentes. */
export function sanitize(text: string) {
  return text
    .replace(/−/g, '-')
    .replace(/[   ]/g, ' ')
    .replace(/[^\u0000-ÿ–—‘’“”•…]/g, '?')
}

/** Passo "redondo" para os eixos (1, 2, 5 × 10^n). */
function niceStep(raw: number) {
  if (raw <= 0) return 1
  const power = 10 ** Math.floor(Math.log10(raw))
  const fraction = raw / power
  return (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * power
}

const generatedLabel = (date: Date) =>
  new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(date)

/** `compress: false` só para testes que leem o texto do PDF. */
export function renderReport(report: PdfReport, libs: PdfLibs, logo?: PdfLogo, { compress = true } = {}) {
  const doc = new libs.jsPDF({ unit: 'mm', format: 'a4', compress })
  const left = PAGE.margin
  const right = PAGE.width - PAGE.margin
  const bottom = PAGE.height - PAGE.margin - FOOTER_SPACE
  let y = PAGE.margin

  const text = (value: string, x: number, at: number, options?: Parameters<JsPDF['text']>[3]) =>
    doc.text(sanitize(value), x, at, options)
  const font = (size: number, style: 'normal' | 'bold' = 'normal', color: Rgb = COLORS.text, family = 'helvetica') => {
    doc.setFont(family, style)
    doc.setFontSize(size)
    doc.setTextColor(...color)
  }
  const ensure = (height: number) => {
    if (y + height <= bottom) return
    doc.addPage()
    y = PAGE.margin
  }
  const fitText = (value: string, width: number) => (doc.splitTextToSize(sanitize(value), width) as string[])[0] ?? ''

  /**
   * Barra com a ponta arredondada e a base reta (skill dataviz), num caminho só:
   * sobrepor retângulos deixa uma costura visível no antialiasing.
   */
  const bar = (x: number, top: number, width: number, height: number, color: Rgb, roundedSide: 'top' | 'right') => {
    const radius = Math.min(0.8, width / 2, height / 2)
    const handle = 0.5523 * radius // aproximação de quarto de círculo por Bézier
    const right = x + width
    const base = top + height
    doc.setFillColor(...color)
    doc.path(
      roundedSide === 'top'
        ? [
            { op: 'm', c: [x, base] },
            { op: 'l', c: [x, top + radius] },
            { op: 'c', c: [x, top + radius - handle, x + radius - handle, top, x + radius, top] },
            { op: 'l', c: [right - radius, top] },
            { op: 'c', c: [right - radius + handle, top, right, top + radius - handle, right, top + radius] },
            { op: 'l', c: [right, base] },
            { op: 'h', c: [] },
          ]
        : [
            { op: 'm', c: [x, top] },
            { op: 'l', c: [right - radius, top] },
            { op: 'c', c: [right - radius + handle, top, right, top + radius - handle, right, top + radius] },
            { op: 'l', c: [right, base - radius] },
            { op: 'c', c: [right, base - radius + handle, right - radius + handle, base, right - radius, base] },
            { op: 'l', c: [x, base] },
            { op: 'h', c: [] },
          ],
    )
    doc.fill()
  }

  // Cabeçalho
  if (logo) {
    const logoWidth = 42
    const logoHeight = (logoWidth * logo.height) / logo.width
    // Sem compressão, o PNG do logo entra cru no PDF (~2 MB).
    doc.addImage(logo.data, 'PNG', left, y, logoWidth, logoHeight, 'logo', 'FAST')
    y += logoHeight + 7
  }
  font(8, 'normal', COLORS.muted)
  text(`Gerado em ${generatedLabel(report.generatedAt)}`, right, PAGE.margin + 4, { align: 'right' })
  font(20, 'bold', COLORS.text, 'times')
  text(report.title, left, y + 6)
  y += 12
  font(10, 'normal', COLORS.muted)
  text(report.subtitle, left, y)
  y += 5
  if (report.demo) {
    font(8, 'normal', COLORS.warning)
    text('Dados de demonstração: números simulados, sem relação com o movimento real.', left, y)
    y += 4
  }
  doc.setDrawColor(...COLORS.border)
  doc.setLineWidth(0.2)
  doc.line(left, y + 2, right, y + 2)
  y += 9

  const sectionTitle = (title: string, description?: string) => {
    ensure(description ? 14 : 10)
    font(11, 'bold')
    text(title, left, y)
    y += 4.5
    if (description) {
      font(8, 'normal', COLORS.muted)
      text(description, left, y)
      y += 4.5
    }
    y += 2
  }

  const sections: Record<PdfSection['kind'], (section: never) => void> = {
    stats: (section: Extract<PdfSection, { kind: 'stats' }>) => {
      const perRow = 3
      const width = CONTENT / perRow
      for (let start = 0; start < section.items.length; start += perRow) {
        ensure(21)
        section.items.slice(start, start + perRow).forEach((item, index) => {
          const x = left + index * width
          font(8, 'normal', COLORS.muted)
          text(fitText(item.label, width - 4), x, y + 3)
          font(15, 'bold')
          text(fitText(item.value, width - 4), x, y + 10)
          if (item.caption) {
            font(7.5, 'normal', COLORS.muted)
            text(fitText(item.caption, width - 4), x, y + 15)
          }
        })
        y += 21
      }
      y += 3
    },

    columns: (section: Extract<PdfSection, { kind: 'columns' }>) => {
      sectionTitle(section.title, section.description)
      const height = 52
      ensure(height + 10)
      const axisWidth = 20
      const plotLeft = left + axisWidth
      const plotWidth = CONTENT - axisWidth
      const plotBottom = y + height
      const max = Math.max(0, ...section.data.map((datum) => datum.value))
      const step = niceStep(max / 4)
      const top = Math.max(step, Math.ceil(max / step) * step)

      doc.setLineWidth(0.15)
      for (let tick = 0; tick <= top + step / 2; tick += step) {
        const at = plotBottom - (tick / top) * height
        doc.setDrawColor(...COLORS.border)
        doc.line(plotLeft, at, right, at)
        font(7, 'normal', COLORS.muted)
        text(section.formatAxis(tick), plotLeft - 2, at + 1, { align: 'right' })
      }

      const slot = plotWidth / Math.max(1, section.data.length)
      const barWidth = Math.min(slot * 0.62, 6)
      const labelled = new Set(section.ticks ?? section.data.map((_, index) => index))
      section.data.forEach((datum, index) => {
        const x = plotLeft + index * slot + (slot - barWidth) / 2
        const barHeight = (datum.value / top) * height
        if (barHeight > 0) bar(x, plotBottom - barHeight, barWidth, barHeight, COLORS['chart-1'], 'top')
        if (labelled.has(index)) {
          font(7, 'normal', COLORS.muted)
          text(datum.tick, x + barWidth / 2, plotBottom + 4, { align: 'center' })
        }
      })
      y = plotBottom + 11
    },

    bars: (section: Extract<PdfSection, { kind: 'bars' }>) => {
      sectionTitle(section.title, section.description)
      const labelWidth = 46
      const valueWidth = 20
      const trackWidth = CONTENT - labelWidth - valueWidth - 4
      const max = Math.max(0, ...section.rows.map((row) => row.value))
      for (const row of section.rows) {
        ensure(6.5)
        font(8.5)
        text(fitText(row.label, labelWidth - 3), left, y + 3.6)
        const width = max === 0 ? 0 : Math.max(0.6, (row.value / max) * trackWidth)
        if (width > 0) bar(left + labelWidth, y + 1.4, width, 3.2, COLORS['chart-1'], 'right')
        font(8.5, 'normal', COLORS.muted)
        text(row.display, right, y + 3.6, { align: 'right' })
        y += 6.5
      }
      y += 5
    },

    segments: (section: Extract<PdfSection, { kind: 'segments' }>) => {
      sectionTitle(section.title, section.description)
      const visible = section.parts.filter((part) => part.share > 0)
      const legendRows = Math.ceil(section.parts.length / 2)
      ensure(14 + legendRows * 6)
      const gap = 0.6
      const available = CONTENT - gap * Math.max(0, visible.length - 1)
      let x = left
      for (const part of visible) {
        const width = part.share * available
        doc.setFillColor(...COLORS[part.color])
        doc.roundedRect(x, y, width, 8, 0.8, 0.8, 'F')
        if (part.share >= 0.1) {
          font(8, 'bold', COLORS.label)
          text(`${Math.round(part.share * 100)}%`, x + 2, y + 5.3)
        }
        x += width + gap
      }
      y += 13
      const columnWidth = CONTENT / 2
      section.parts.forEach((part, index) => {
        const columnX = left + (index % 2) * columnWidth
        const rowY = y + Math.floor(index / 2) * 6
        doc.setFillColor(...COLORS[part.color])
        doc.roundedRect(columnX, rowY - 2.4, 2.6, 2.6, 0.5, 0.5, 'F')
        font(8.5)
        text(part.label, columnX + 4.5, rowY)
        font(8.5, 'normal', COLORS.muted)
        text(part.amount, columnX + columnWidth - 6, rowY, { align: 'right' })
      })
      y += legendRows * 6 + 4
    },

    meters: (section: Extract<PdfSection, { kind: 'meters' }>) => {
      sectionTitle(section.title, section.description)
      const toneColor = { ok: COLORS['chart-1'], warning: COLORS.warning, critical: COLORS.destructive }
      const toneLabel = { ok: '', warning: 'Atenção', critical: 'Crítico' }
      for (const row of section.rows) {
        const note = [toneLabel[row.tone], row.detail].filter(Boolean).join(': ')
        const height = note ? 13 : 9
        ensure(height)
        font(9, 'bold')
        text(fitText(row.label, CONTENT - 30), left, y + 3.5)
        text(row.display, right, y + 3.5, { align: 'right' })
        // Trilho e preenchimento; a severidade também vai em texto na linha de baixo.
        doc.setFillColor(...COLORS.track)
        doc.roundedRect(left, y + 5.5, CONTENT, 2.4, 1.2, 1.2, 'F')
        const width = Math.min(1, Math.max(0, row.value)) * CONTENT
        if (width > 0) {
          doc.setFillColor(...toneColor[row.tone])
          doc.roundedRect(left, y + 5.5, Math.max(width, 2.4), 2.4, 1.2, 1.2, 'F')
        }
        if (note) {
          font(7.5, row.tone === 'ok' ? 'normal' : 'bold', row.tone === 'ok' ? COLORS.muted : toneColor[row.tone])
          text(fitText(note, CONTENT), left, y + 11.5)
        }
        y += height + 1.5
      }
      y += 3
    },

    table: (section: Extract<PdfSection, { kind: 'table' }>) => {
      sectionTitle(section.title)
      libs.autoTable(doc, {
        startY: y,
        head: [section.head.map(sanitize)],
        body: section.body.map((row) => row.map(sanitize)),
        theme: 'plain',
        margin: { left, right: PAGE.margin, top: PAGE.margin, bottom: PAGE.margin + FOOTER_SPACE },
        styles: { font: 'helvetica', fontSize: 8, textColor: COLORS.text, cellPadding: 1.6 },
        headStyles: { fontStyle: 'bold', fillColor: COLORS.track },
        alternateRowStyles: { fillColor: COLORS.stripe },
        columnStyles: Object.fromEntries((section.align ?? []).map((align, index) => [index, { halign: align }])),
        // O cabeçalho segue o alinhamento da coluna (columnStyles só vale para o corpo).
        didParseCell: (data) => {
          if (data.section === 'head') data.cell.styles.halign = section.align?.[data.column.index] ?? 'left'
        },
      })
      const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY
      y = (finalY ?? y) + 9
    },
  }

  for (const section of report.sections) sections[section.kind](section as never)

  // Rodapé em todas as páginas
  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.setDrawColor(...COLORS.border)
    doc.setLineWidth(0.2)
    doc.line(left, PAGE.height - 13, right, PAGE.height - 13)
    font(7.5, 'normal', COLORS.muted)
    text('Apparenza Hub, uso interno', left, PAGE.height - 9)
    text(`Página ${page} de ${pages}`, right, PAGE.height - 9, { align: 'right' })
  }
  return doc
}

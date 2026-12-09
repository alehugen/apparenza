import type { PdfReport } from './report'
import { renderReport, type PdfLogo } from './renderReport'

// Dimensões do PNG em public/brand/apparenza-logo.png.
const LOGO = { url: '/brand/apparenza-logo.png', width: 1442, height: 350 }

async function loadLogo(): Promise<PdfLogo> {
  const response = await fetch(LOGO.url)
  if (!response.ok) throw new Error(`logo: ${response.status}`)
  const blob = await response.blob()
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
  return { data, width: LOGO.width, height: LOGO.height }
}

/** Gera e baixa o relatório. jsPDF e autotable só são carregados aqui, no clique. */
export async function exportReportPdf(report: PdfReport, filename: string) {
  const [{ jsPDF }, { autoTable }, logo] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    // Sem o logo (offline, por exemplo), o relatório sai assim mesmo.
    loadLogo().catch(() => undefined),
  ])
  renderReport(report, { jsPDF, autoTable }, logo).save(filename)
}

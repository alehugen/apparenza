import type { ChartColor } from '@/shared/lib/chartColors'
import type { TableModel } from '@/shared/lib/table'

/** Relatório em PDF: o que cada painel quer imprimir, sem saber como o PDF é desenhado. */
export interface PdfReport {
  title: string
  /** Filtros aplicados (ex.: "Novembro de 2026, todos os vendedores"). */
  subtitle: string
  generatedAt: Date
  /** Dados simulados: o PDF avisa, como a tela (skill dataviz). */
  demo: boolean
  sections: PdfSection[]
}

export type PdfSection =
  | { kind: 'stats'; items: { label: string; value: string; caption?: string }[] }
  | {
      kind: 'columns'
      title: string
      description?: string
      data: { tick: string; value: number }[]
      /** Índices com rótulo no eixo x; sem isso, todos. */
      ticks?: number[]
      formatAxis: (value: number) => string
    }
  | { kind: 'bars'; title: string; description?: string; rows: { label: string; value: number; display: string }[] }
  | {
      kind: 'segments'
      title: string
      description?: string
      parts: { label: string; share: number; amount: string; color: ChartColor }[]
    }
  | {
      kind: 'meters'
      title: string
      description?: string
      /** `value` de 0 a 1; `tone` vira cor e também texto (status nunca só pela cor). */
      rows: { label: string; value: number; display: string; detail?: string; tone: 'ok' | 'warning' | 'critical' }[]
    }
  | ({ kind: 'table'; title: string } & TableModel)

/** Um ponto do gráfico de colunas, já com os textos prontos. */
export interface ColumnDatum {
  /** Rótulo no eixo x. */
  tick: string
  value: number
  /** Valor em destaque no tooltip. */
  title: string
  /** Contexto no tooltip (ex.: a data por extenso). */
  subtitle: string
  detail?: string
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)

export const dayLabel = (date: string) => String(Number(date.slice(8, 10)))

/** Índices marcados no eixo de um mês: o dia 1 e depois de 5 em 5. */
export function dayTicks(totalDays: number) {
  const ticks = [0]
  for (let index = 4; index < totalDays; index += 5) ticks.push(index)
  return ticks
}

/** Tooltip: o valor em destaque, o contexto em segundo plano (skill dataviz). */
export function tooltipHtml(datum: ColumnDatum) {
  const detail = datum.detail ? `<span>${escapeHtml(datum.detail)}</span>` : ''
  return `<div class="grid gap-0.5 rounded-lg border bg-popover px-3 py-2 text-xs text-muted-foreground shadow-lg"><strong class="text-sm font-semibold text-popover-foreground">${escapeHtml(datum.title)}</strong><span>${escapeHtml(datum.subtitle)}</span>${detail}</div>`
}

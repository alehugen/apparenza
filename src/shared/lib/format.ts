const LOCALE = 'pt-BR'

const currency = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'BRL' })
const compactCurrency = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumSignificantDigits: 3,
})
const integer = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })

export function formatCurrency(value: number, { compact = false } = {}) {
  return (compact ? compactCurrency : currency).format(value)
}

export const formatInteger = (value: number) => integer.format(value)

/** Razão (0,234) em percentual ("23,4%"). */
export function formatPercent(rate: number, digits = 1) {
  return new Intl.NumberFormat(LOCALE, {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(rate)
}

/** Variação com sinal explícito ("+4,2%", "−10,0%"), para deltas. */
export function formatSignedPercent(rate: number, digits = 1) {
  const text = formatPercent(Math.abs(rate), digits)
  if (rate > 0) return `+${text}`
  if (rate < 0) return `−${text}`
  return text
}

/** Markup como multiplicador ("4,10×"). */
export function formatMultiplier(value: number) {
  return `${value.toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}×`
}

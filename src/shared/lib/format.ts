import { previousPeriod, type Period } from '@/shared/domain/period'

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

const longDate = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })

/** Data AAAA-MM-DD por extenso ("terça-feira, 3 de novembro"). Meio-dia evita virar o dia pelo fuso. */
export const formatLongDate = (date: string) => longDate.format(new Date(`${date}T12:00`))

/** Mês por extenso: "novembro" ou, com o ano, "Novembro de 2026" (para títulos). */
export function formatMonth(period: Period, { withYear = false } = {}) {
  const date = new Date(period.year, period.month - 1, 1)
  if (!withYear) return new Intl.DateTimeFormat(LOCALE, { month: 'long' }).format(date)
  return capitalize(new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' }).format(date))
}

/** Mês anterior por extenso ("outubro"), para "vs outubro". */
export const formatPreviousMonth = (period: Period) => formatMonth(previousPeriod(period))

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** AAAA-MM-DD em DD/MM/AAAA. */
export const formatDate = (key: string) => key.split('-').reverse().join('/')

const shortDay = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' })

/** Dia e mês curtos ("9 de nov."). */
export const formatShortDay = (key: string) => shortDay.format(new Date(`${key}T12:00`))

/** Quantidade com a palavra no singular ou plural ("1 parcela", "3 parcelas"). */
export const plural = (count: number, one: string, many: string) => `${formatInteger(count)} ${count === 1 ? one : many}`

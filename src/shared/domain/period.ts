/** Mês de referência dos relatórios. `month` vai de 1 a 12. */
export interface Period {
  year: number
  month: number
}

export const periodOf = (date: Date): Period => ({ year: date.getFullYear(), month: date.getMonth() + 1 })

export function previousPeriod({ year, month }: Period): Period {
  return month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 }
}

export function nextPeriod({ year, month }: Period): Period {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 }
}

export const comparePeriods = (a: Period, b: Period) => a.year * 12 + a.month - (b.year * 12 + b.month)

export const periodKey = ({ year, month }: Period) => `${year}-${String(month).padStart(2, '0')}`

/** Todos os dias do mês, como AAAA-MM-DD. */
export function daysOf(period: Period): string[] {
  const total = new Date(period.year, period.month, 0).getDate()
  return Array.from({ length: total }, (_, index) => `${periodKey(period)}-${String(index + 1).padStart(2, '0')}`)
}

/** Datas como texto AAAA-MM-DD (dia local, sem hora): comparáveis com < e >, sem surpresa de fuso. */

const pad = (value: number) => String(value).padStart(2, '0')

export const toDateKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

// Meio-dia: a conta de dias não muda com horário de verão.
const parse = (key: string) => new Date(`${key}T12:00`)

export function addDays(key: string, days: number) {
  const date = parse(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

export const daysBetween = (from: string, to: string) => Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000)

/** Segunda-feira da semana da data. */
export function startOfWeek(key: string) {
  const weekday = parse(key).getDay()
  return addDays(key, weekday === 0 ? -6 : 1 - weekday)
}

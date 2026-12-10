/** Razão entre parte e todo; sem todo, não há razão. */
export const ratio = (part: number, whole: number) => (whole === 0 ? null : part / whole)

/** Variação relativa (0,1 = +10%); sem valor atual ou sem base de comparação, não há variação. */
export function change(current: number | null, previous: number | null | undefined) {
  if (current === null || !previous) return null
  return (current - previous) / previous
}

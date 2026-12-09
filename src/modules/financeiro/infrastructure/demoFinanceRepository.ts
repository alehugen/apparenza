import { ok } from '@/shared/domain/result'
import type { FinanceRepository } from '../domain/financeRepository'
import { comparePeriods, daysOf, periodKey, periodOf, type Period } from '@/shared/domain/period'
import type { SaleItem } from '../domain/saleItem'

/** Participação de cada canal nas vendas, medida nos relatórios de novembro/2026. */
const CHANNELS: [string, number][] = [
  ['WhatsApp', 85.35],
  ['Balcão', 6.37],
  ['Telefone', 2.85],
  ['E-mail', 2.19],
  ['Facebook', 1.39],
  ['SMS', 1.04],
  ['Telegram', 0.48],
  ['E-commerce', 0.19],
  ['Instagram', 0.08],
  ['Farma App', 0.04],
  ['iFood', 0.02],
]
const CHANNEL_TOTAL = CHANNELS.reduce((sum, [, weight]) => sum + weight, 0)
const SALES_PER_WEEKDAY = 112

/** Gerador pseudoaleatório com semente (mulberry32): o mesmo mês gera sempre os mesmos dados. */
function seededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cents = (value: number) => Math.round(value * 100) / 100

function generate(period: Period, lastDay: string): SaleItem[] {
  const random = seededRandom(period.year * 100 + period.month)
  const pickChannel = () => {
    let roll = random() * CHANNEL_TOTAL
    for (const [channel, weight] of CHANNELS) {
      roll -= weight
      if (roll <= 0) return channel
    }
    return CHANNELS[0]![0]
  }
  // Sazonalidade leve entre os meses.
  const monthFactor = 1 + 0.08 * Math.sin(period.month)
  let saleId = 700_000 + (period.year * 12 + period.month) * 5_000
  const items: SaleItem[] = []

  for (const date of daysOf(period)) {
    if (date > lastDay) break
    const weekday = new Date(`${date}T12:00`).getDay()
    if (weekday === 0) continue
    const dayFactor = weekday === 6 ? 0.45 : 1
    const sales = Math.round(SALES_PER_WEEKDAY * monthFactor * dayFactor * (0.85 + random() * 0.3))

    for (let sale = 0; sale < sales; sale++) {
      saleId += 1
      const channel = pickChannel()
      const roll = random()
      const itemCount = roll < 0.5 ? 1 : roll < 0.82 ? 2 : 3

      for (let index = 0; index < itemCount; index++) {
        const kind = random() < 0.857 ? 'formula' : 'acabado'
        const base = kind === 'formula' ? 100 : 65
        const price = cents(base * (0.5 + random() + random() ** 4 * 2))
        items.push({
          saleId,
          date,
          channel,
          kind,
          price,
          cost: cents(price * (0.12 + random() * 0.25)),
          fixedCost: kind === 'formula' ? (random() < 0.75 ? 73 : 76) : random() < 0.65 ? 0 : 25,
          additional: cents(price * (0.02 + random() * 0.12)),
        })
      }
    }
  }
  return items
}

/**
 * shortcut: dados simulados com o formato dos relatórios do sistema, até a integração existir;
 * troque por um repositório da integração no index.ts do módulo.
 */
export function createDemoFinanceRepository({
  today = () => new Date(),
  delayMs = 350,
}: { today?: () => Date; delayMs?: number } = {}): FinanceRepository {
  return {
    async saleItems(period) {
      // Pausa curta para a interface mostrar o carregamento como fará com a integração.
      if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs))

      const now = today()
      const relation = comparePeriods(period, periodOf(now))
      if (relation > 0) return ok([])
      // Data local (não UTC), para o dia não virar às 21h de Brasília.
      const todayKey = `${periodKey(periodOf(now))}-${String(now.getDate()).padStart(2, '0')}`
      const lastDay = relation === 0 ? todayKey : '9999-12-31'
      return ok(generate(period, lastDay))
    },
  }
}

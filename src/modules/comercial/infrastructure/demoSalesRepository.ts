import { comparePeriods, daysOf, periodKey, periodOf, type Period } from '@/shared/domain/period'
import { ok } from '@/shared/domain/result'
import { seededRandom } from '@/shared/lib/seededRandom'
import type { PaymentStatus, Sale, Seller } from '../domain/sale'
import type { SalesRepository } from '../domain/salesRepository'

/**
 * Vendedores fictícios. O peso de cada um repete a distribuição de vendas por vendedor
 * medida no relatório de novembro/2026 (os nomes reais não entram no código).
 */
const SELLERS: [Seller, number][] = [
  [{ code: 124, name: 'Fernanda Lima' }, 352],
  [{ code: 243, name: 'Rafael Costa' }, 315],
  [{ code: 261, name: 'Juliana Alves' }, 265],
  [{ code: 260, name: 'Bruno Martins' }, 220],
  [{ code: 118, name: 'Camila Rocha' }, 193],
  [{ code: 205, name: 'Diego Souza' }, 178],
  [{ code: 137, name: 'Patrícia Gomes' }, 173],
  [{ code: 229, name: 'Lucas Ferreira' }, 160],
  [{ code: 152, name: 'Mariana Ribeiro' }, 156],
  [{ code: 198, name: 'Thiago Carvalho' }, 140],
  [{ code: 171, name: 'Aline Barbosa' }, 127],
  [{ code: 213, name: 'Gustavo Teixeira' }, 109],
  [{ code: 146, name: 'Larissa Pinto' }, 105],
  [{ code: 236, name: 'Felipe Araújo' }, 95],
  [{ code: 182, name: 'Natália Mendes' }, 72],
  [{ code: 250, name: 'Rodrigo Cardoso' }, 40],
  [{ code: 163, name: 'Vanessa Dias' }, 37],
  [{ code: 221, name: 'Eduardo Nunes' }, 22],
  [{ code: 109, name: 'Bianca Moreira' }, 17],
  [{ code: 267, name: 'André Correia' }, 13],
  [{ code: 158, name: 'Letícia Freitas' }, 13],
  [{ code: 192, name: 'Marcelo Vieira' }, 11],
  [{ code: 244, name: 'Renata Castro' }, 8],
  [{ code: 131, name: 'Leonardo Ramos' }, 7],
  [{ code: 255, name: 'Sabrina Lopes' }, 2],
  [{ code: 176, name: 'Fábio Monteiro' }, 2],
  [{ code: 219, name: 'Daniela Cunha' }, 2],
  [{ code: 103, name: 'Igor Batista' }, 1],
]
const SELLER_TOTAL = SELLERS.reduce((sum, [, weight]) => sum + weight, 0)

/** Vendas médias por dia da semana (domingo fechado), medidas em novembro/2026. */
const SALES_PER_WEEKDAY = [0, 150, 154, 150, 134, 87, 34]

function generate(period: Period, lastDay: string): Sale[] {
  // Semente diferente da do Financeiro, para os módulos não repetirem a mesma sequência.
  const random = seededRandom(period.year * 1000 + period.month * 7 + 3)
  const pick = <T>(options: [T, number][], total: number) => {
    let roll = random() * total
    for (const [option, weight] of options) {
      roll -= weight
      if (roll <= 0) return option
    }
    return options[0]![0]
  }
  // Valor com cauda longa (mediana ~R$ 150, média ~R$ 240), como nos relatórios.
  const saleValue = () => {
    const normal = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
    return Math.round(150 * Math.exp(0.95 * normal) * 10) / 10
  }
  const payment = (): PaymentStatus => {
    const roll = random()
    return roll < 0.54 ? 'pendente' : roll < 0.994 ? 'pago' : 'convenio'
  }
  const monthFactor = 1 + 0.07 * Math.sin(period.month * 1.3)
  let id = 700_000 + (period.year * 12 + period.month) * 4_000
  const sales: Sale[] = []

  for (const date of daysOf(period)) {
    if (date > lastDay) break
    const base = SALES_PER_WEEKDAY[new Date(`${date}T12:00`).getDay()]!
    const count = Math.round(base * monthFactor * (0.88 + random() * 0.24))
    for (let index = 0; index < count; index++) {
      sales.push({
        id: ++id,
        date,
        seller: pick(SELLERS, SELLER_TOTAL),
        payment: payment(),
        cancelled: random() < 0.01,
        value: saleValue(),
      })
    }
  }
  return sales
}

/**
 * shortcut: vendas simuladas com o formato do relatório "Vendas por Status", até a integração existir;
 * troque por um repositório da integração no index.ts do módulo.
 */
export function createDemoSalesRepository({
  today = () => new Date(),
  delayMs = 350,
}: { today?: () => Date; delayMs?: number } = {}): SalesRepository {
  return {
    async sales(period) {
      // Pausa curta para a interface mostrar o carregamento como fará com a integração.
      if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs))

      const now = today()
      const relation = comparePeriods(period, periodOf(now))
      if (relation > 0) return ok([])
      // Data local (não UTC), para o dia não virar às 21h de Brasília.
      const todayKey = `${periodKey(periodOf(now))}-${String(now.getDate()).padStart(2, '0')}`
      return ok(generate(period, relation === 0 ? todayKey : '9999-12-31'))
    },
  }
}

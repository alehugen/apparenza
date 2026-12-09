import { addDays, toDateKey } from '@/shared/domain/date'
import { ok } from '@/shared/domain/result'
import { seededRandom } from '@/shared/lib/seededRandom'
import type { Payable } from '../domain/payable'
import type { PayablesRepository } from '../domain/payablesRepository'

// Filiais da própria Apparenza (dados do cliente); fornecedores fictícios.
const PRODUCTION = 'Biolife – Produção'
const BATEL = 'Apparenza Batel'
const HARMONIZA = 'Harmoniza Pharma'

const RAW_MATERIAL_SUPPLIERS: [string, number][] = [
  ['Química Fina Paraná', 22],
  ['Vidraria Sul Embalagens', 18],
  ['Insumos Fórmula Base', 14],
  ['Cápsulas & Cia', 10],
  ['Essências do Vale', 8],
  ['Plásticos Curitiba', 7],
  ['Nutri Ativos Distribuidora', 6],
  ['Dermoativos Comércio', 5],
  ['Óleos Naturais do Sul', 4],
  ['Gráfica Rótulo Certo', 3],
  ['Lab Embalagens Premium', 2],
  ['Farmacotécnica Insumos', 1],
]
const RESALE_SUPPLIERS: [string, number][] = [
  ['Distribuidora Bem-Estar', 3],
  ['Cosméticos Serra Verde', 2],
]
const total = (options: [string, number][]) => options.reduce((sum, [, weight]) => sum + weight, 0)

function generate(today: string): Payable[] {
  const random = seededRandom(Number(today.replace(/-/g, '')))
  const pick = (options: [string, number][]) => {
    let roll = random() * total(options)
    for (const [option, weight] of options) {
      roll -= weight
      if (roll <= 0) return option
    }
    return options[0]![0]
  }
  const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1))
  const cents = (value: number) => Math.round(value * 100) / 100
  const payables: Payable[] = []

  // Notas de compra lançadas nos últimos meses, parceladas pelo sistema.
  for (let daysAgo = 130; daysAgo >= 0; daysAgo--) {
    if (random() > 0.6) continue
    const issued = addDays(today, -daysAgo)
    const resale = random() < 0.12
    const supplier = pick(resale ? RESALE_SUPPLIERS : RAW_MATERIAL_SUPPLIERS)
    const branch = resale ? HARMONIZA : random() < 0.9 ? PRODUCTION : BATEL
    const installments = [1, 2, 3, 3, 4, 5, 6][between(0, 6)]!
    const interval = [7, 15, 30, 30][between(0, 3)]!
    const invoiceTotal = 4_200 * Math.exp(0.7 * (random() + random() + random() - 1.5))
    const invoice = String(between(1_000, 1_200_000))

    for (let installment = 1; installment <= installments; installment++) {
      const dueDate = addDays(issued, between(28, 35) + (installment - 1) * interval)
      // Já venceu: a maioria foi paga e sai da agenda; algumas ficam em atraso.
      if (dueDate < today && random() > 0.18) continue
      payables.push({
        id: `${invoice}-${installment}`,
        branch,
        supplier,
        account: resale ? 'Mercadoria para revenda' : 'Matéria-prima para estoque',
        invoice,
        installment,
        dueDate,
        amount: cents(invoiceTotal / installments),
      })
    }
  }

  // Empréstimo parcelado e impostos mensais, nos próximos meses.
  const [year, month] = today.split('-').map(Number) as [number, number]
  for (let offset = 0; offset < 4; offset++) {
    const date = new Date(year, month - 1 + offset, 1)
    const monthKey = toDateKey(date).slice(0, 8)
    const number = 70 + offset
    payables.push({
      id: `emprestimo-7637-${number}`,
      branch: BATEL,
      supplier: 'Banco Parceiro S.A.',
      account: 'Empréstimos',
      invoice: '7637',
      installment: number,
      dueDate: `${monthKey}10`,
      amount: 3_850,
      note: `Parcelamento: ${number} de 99, contrato 7637`,
    })
    if (offset > 2) continue
    for (const branch of [PRODUCTION, BATEL, HARMONIZA]) {
      payables.push({
        id: `icms-${monthKey}${branch}`,
        branch,
        supplier: 'Receita Estadual (ICMS)',
        account: 'Impostos',
        invoice: `ICMS ${monthKey.slice(0, 7)}`,
        installment: 1,
        dueDate: `${monthKey}20`,
        amount: cents(1_500 + random() * 6_500),
      })
    }
  }

  return payables
}

/**
 * shortcut: agenda simulada com o formato do relatório de contas a pagar, até a integração existir;
 * troque por um repositório da integração no index.ts do módulo.
 */
export function createDemoPayablesRepository({
  today = () => new Date(),
  delayMs = 350,
}: { today?: () => Date; delayMs?: number } = {}): PayablesRepository {
  return {
    async openPayables() {
      // Pausa curta para a interface mostrar o carregamento como fará com a integração.
      if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs))
      return ok(generate(toDateKey(today())))
    },
  }
}

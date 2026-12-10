import { addDays, toDateKey } from '@/shared/domain/date'
import { ok } from '@/shared/domain/result'
import { seededRandom } from '@/shared/lib/seededRandom'
import type { ProductionRecord, Sector, StockItem } from '../domain/production'
import type { ProductionRepository } from '../domain/productionRepository'
import { averageDailyBySector } from '../domain/stockAnalysis'

/**
 * Setores e capacidade diária. As médias de produção seguem a proporção de fórmulas por forma
 * farmacêutica no relatório "Vendas por Status" de novembro/2026; as capacidades são suposições
 * a confirmar com o laboratório.
 */
const SECTORS: (Sector & { averagePerDay: number })[] = [
  { id: 'capsulas', name: 'Cápsulas', dailyCapacity: 120, averagePerDay: 95 },
  { id: 'semissolidos', name: 'Semissólidos', dailyCapacity: 60, averagePerDay: 48 },
  { id: 'florais', name: 'Florais', dailyCapacity: 25, averagePerDay: 18 },
  { id: 'liquidos', name: 'Líquidos', dailyCapacity: 15, averagePerDay: 9 },
  { id: 'saches', name: 'Sachês e pós', dailyCapacity: 10, averagePerDay: 6 },
]

/** Ritmo por dia da semana (domingo fechado), como nas vendas. */
const WEEKDAY_FACTOR = [0, 1.1, 1.12, 1.1, 1, 0.65, 0.25]

type ItemSpec = Omit<StockItem, 'quantity' | 'minimum' | 'lots'> & {
  /** Dias de produção que o estoque cobre na demonstração (0 = ruptura). */
  coverage: number
}

const ALL_SECTORS = SECTORS.map((sector) => ({ sectorId: sector.id, perFormula: 1 }))

/** Insumos fictícios no formato do sistema; os marcados com NF aparecem na nota fiscal de exemplo. */
const ITEMS: ItemSpec[] = [
  { code: 'CAP-00', name: 'Cápsula gelatinosa nº 00', unit: 'un', category: 'Cápsula vazia', leadTimeDays: 7, coverage: 26, usage: [{ sectorId: 'capsulas', perFormula: 25 }] },
  { code: 'CAP-0', name: 'Cápsula gelatinosa nº 0', unit: 'un', category: 'Cápsula vazia', leadTimeDays: 7, coverage: 6, usage: [{ sectorId: 'capsulas', perFormula: 30 }] },
  { code: 'CAP-1', name: 'Cápsula gelatinosa nº 1', unit: 'un', category: 'Cápsula vazia', leadTimeDays: 7, coverage: 11, usage: [{ sectorId: 'capsulas', perFormula: 15 }] },
  { code: 'POTE-60', name: 'Pote plástico 60 mL com tampa', unit: 'un', category: 'Embalagem', leadTimeDays: 10, coverage: 34, usage: [{ sectorId: 'capsulas', perFormula: 0.7 }] },
  { code: 'POTE-120', name: 'Pote plástico 120 mL com tampa', unit: 'un', category: 'Embalagem', leadTimeDays: 10, coverage: 4, usage: [{ sectorId: 'capsulas', perFormula: 0.3 }] },
  { code: 'SIL-1', name: 'Sachê de sílica 1 g', unit: 'un', category: 'Embalagem', leadTimeDays: 12, coverage: 48, usage: [{ sectorId: 'capsulas', perFormula: 1 }] },
  { code: 'CARV-1', name: 'Sachê de carvão ativo 1 g', unit: 'un', category: 'Embalagem', leadTimeDays: 12, coverage: 60, usage: [{ sectorId: 'capsulas', perFormula: 0.4 }] },
  { code: 'EXC-CAP', name: 'Excipiente padrão para cápsulas', unit: 'g', category: 'Matéria-prima', leadTimeDays: 5, coverage: 22, usage: [{ sectorId: 'capsulas', perFormula: 18 }] },
  { code: 'VIT-D3', name: 'Vitamina D3 100.000 UI/g', unit: 'g', category: 'Matéria-prima', leadTimeDays: 8, coverage: 35, usage: [{ sectorId: 'capsulas', perFormula: 0.4 }] },
  { code: 'BISN-30', name: 'Bisnaga de alumínio 30 g', unit: 'un', category: 'Embalagem', leadTimeDays: 10, coverage: 0, usage: [{ sectorId: 'semissolidos', perFormula: 0.55 }] },
  { code: 'POTE-CR', name: 'Pote para creme 30 g', unit: 'un', category: 'Embalagem', leadTimeDays: 10, coverage: 16, usage: [{ sectorId: 'semissolidos', perFormula: 0.35 }] },
  { code: 'AIRLESS-10', name: 'Frasco airless 10 mL dourado', unit: 'un', category: 'Embalagem', leadTimeDays: 15, coverage: 70, usage: [{ sectorId: 'semissolidos', perFormula: 0.1 }] },
  { code: 'BASE-CR', name: 'Base creme não iônica', unit: 'g', category: 'Matéria-prima', leadTimeDays: 4, coverage: 9, usage: [{ sectorId: 'semissolidos', perFormula: 28 }] },
  { code: 'GEL-NAT', name: 'Gel de natrosol', unit: 'g', category: 'Matéria-prima', leadTimeDays: 4, coverage: 30, usage: [{ sectorId: 'semissolidos', perFormula: 6 }] },
  { code: 'HIALU', name: 'Ácido hialurônico', unit: 'g', category: 'Matéria-prima', leadTimeDays: 12, coverage: 45, usage: [{ sectorId: 'semissolidos', perFormula: 0.25 }] },
  { code: 'FR-30', name: 'Frasco âmbar 30 mL', unit: 'un', category: 'Embalagem', leadTimeDays: 10, coverage: 13, usage: [{ sectorId: 'florais', perFormula: 1 }, { sectorId: 'liquidos', perFormula: 0.6 }] },
  { code: 'TAMPA-DIF', name: 'Tampa difusora 18 mm dourada', unit: 'un', category: 'Embalagem', leadTimeDays: 15, coverage: 90, usage: [{ sectorId: 'florais', perFormula: 0.3 }] },
  { code: 'BULBO', name: 'Bulbo de silicone preto', unit: 'un', category: 'Embalagem', leadTimeDays: 15, coverage: 40, usage: [{ sectorId: 'florais', perFormula: 0.7 }] },
  { code: 'CANULA-65', name: 'Cânula 65 mm', unit: 'un', category: 'Embalagem', leadTimeDays: 15, coverage: 12, usage: [{ sectorId: 'florais', perFormula: 0.7 }] },
  { code: 'CONHAQUE', name: 'Conhaque para florais', unit: 'mL', category: 'Matéria-prima', leadTimeDays: 7, coverage: 25, usage: [{ sectorId: 'florais', perFormula: 6 }] },
  { code: 'FR-100', name: 'Frasco âmbar 100 mL', unit: 'un', category: 'Embalagem', leadTimeDays: 10, coverage: 28, usage: [{ sectorId: 'liquidos', perFormula: 0.4 }] },
  { code: 'VEIC-ORAL', name: 'Veículo para solução oral', unit: 'mL', category: 'Matéria-prima', leadTimeDays: 5, coverage: 14, usage: [{ sectorId: 'liquidos', perFormula: 60 }] },
  { code: 'MINOX', name: 'Minoxidil', unit: 'g', category: 'Matéria-prima', leadTimeDays: 8, coverage: 20, usage: [{ sectorId: 'liquidos', perFormula: 1.2 }] },
  { code: 'SACHE-KR', name: 'Sachê kraft individual', unit: 'un', category: 'Embalagem', leadTimeDays: 10, coverage: 22, usage: [{ sectorId: 'saches', perFormula: 30 }] },
  { code: 'MALTO', name: 'Maltodextrina', unit: 'g', category: 'Matéria-prima', leadTimeDays: 5, coverage: 3, usage: [{ sectorId: 'saches', perFormula: 25 }] },
  { code: 'ROTULO', name: 'Rótulo adesivo de fórmula', unit: 'un', category: 'Embalagem', leadTimeDays: 6, coverage: 18, usage: ALL_SECTORS },
]

const dateSeed = (date: string) => Number(date.replace(/-/g, ''))

/** Produção de um dia, com semente pela data: o mesmo dia sai igual em qualquer consulta. */
function productionOf(date: string): ProductionRecord[] {
  const factor = WEEKDAY_FACTOR[new Date(`${date}T12:00`).getDay()]!
  if (factor === 0) return []
  const random = seededRandom(dateSeed(date))
  return SECTORS.map((sector) => ({
    date,
    sectorId: sector.id,
    formulas: Math.round(sector.averagePerDay * factor * (0.85 + random() * 0.3)),
  }))
}

function productionBetween(from: string, to: string, today: string) {
  const records: ProductionRecord[] = []
  // Só dias já fechados: a produção de hoje ainda não terminou.
  for (let date = from; date <= to && date < today; date = addDays(date, 1)) records.push(...productionOf(date))
  return records
}

function stockOf(today: string): StockItem[] {
  const random = seededRandom(dateSeed(today) + 7)
  const averageDaily = averageDailyBySector(productionBetween(addDays(today, -30), addDays(today, -1), today))
  return ITEMS.map(({ coverage, ...spec }, index) => {
    const daily = spec.usage.reduce((sum, use) => sum + use.perFormula * (averageDaily[use.sectorId] ?? 0), 0)
    const quantity = Math.round(daily * coverage)
    const shelfLife = spec.category === 'Matéria-prima' ? [30, 300] : [200, 900]
    // Alguns lotes perto de vencer (e um vencido) para a demonstração ter o que mostrar.
    const firstExpiry =
      spec.code === 'HIALU' ? -6 : index % 5 === 0 ? 10 + Math.floor(random() * 45) : shelfLife[0]! + Math.floor(random() * shelfLife[1]!)
    const firstLot = quantity > 0 ? Math.max(1, Math.round(quantity * (spec.code === 'HIALU' ? 0.15 : 0.4))) : 0
    return {
      ...spec,
      quantity,
      minimum: Math.round(daily * spec.leadTimeDays),
      lots:
        quantity > 0
          ? [
              { lot: `${spec.code}-${2600 + index}A`, expiry: addDays(today, firstExpiry), quantity: firstLot },
              { lot: `${spec.code}-${2600 + index}B`, expiry: addDays(today, firstExpiry + 120 + Math.floor(random() * 200)), quantity: quantity - firstLot },
            ].filter((lot) => lot.quantity > 0)
          : [],
    }
  })
}

/**
 * shortcut: laboratório simulado (setores, produção e estoque) até a integração existir;
 * troque por um repositório da integração no index.ts do módulo.
 */
export function createDemoProductionRepository({
  today = () => new Date(),
  delayMs = 350,
}: { today?: () => Date; delayMs?: number } = {}): ProductionRepository {
  // Pausa curta para a interface mostrar o carregamento como fará com a integração.
  const wait = () => (delayMs > 0 ? new Promise((resolve) => setTimeout(resolve, delayMs)) : Promise.resolve())
  return {
    async sectors() {
      await wait()
      return ok(SECTORS.map(({ id, name, dailyCapacity }) => ({ id, name, dailyCapacity })))
    },
    async production(from, to) {
      await wait()
      return ok(productionBetween(from, to, toDateKey(today())))
    },
    async stock() {
      await wait()
      return ok(stockOf(toDateKey(today())))
    },
  }
}

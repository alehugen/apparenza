import { ok } from '@/shared/domain/result'
import { getStockPosition, type StockPosition } from '../application/production'
import type { StockItem } from '../domain/production'
import {
  capacityMeters,
  coverageLabel,
  expiryLabel,
  formatQuantity,
  stockCsv,
  stockIndicators,
  stockReport,
} from './stockView'

const item = (code: string, quantity: number, leadTimeDays = 5): StockItem => ({
  code,
  name: `Item ${code}`,
  unit: 'un',
  category: 'Embalagem',
  quantity,
  minimum: 10,
  leadTimeDays,
  usage: [{ sectorId: 'capsulas', perFormula: 1 }],
  lots: [{ lot: `${code}-1`, expiry: '2026-12-01', quantity }],
})

async function position(): Promise<StockPosition> {
  const result = await getStockPosition(
    {
      sectors: async () => ok([{ id: 'capsulas', name: 'Cápsulas', dailyCapacity: 120 }]),
      production: async () => ok([{ date: '2026-12-02', sectorId: 'capsulas', formulas: 100 }]),
      stock: async () => ok([item('A', 0), item('B', 300), item('C', 900), item('D', 5_000)]),
    },
    '2026-12-09',
  )
  if (!result.ok) throw new Error()
  return result.value
}

describe('stockView', () => {
  it('destaca quantos itens precisam de reposição', async () => {
    const indicators = stockIndicators(await position())

    expect(indicators[0]).toMatchObject({ label: 'Precisam de reposição', value: '2', caption: '1 em ruptura e 1 crítico' })
    expect(indicators.map((i) => i.label)).toEqual([
      'Precisam de reposição',
      'Em atenção',
      'Lotes vencendo em 60 dias',
      'Itens em dia',
      'Cobertura mediana',
    ])
  })

  it('mostra a capacidade de cada setor com o estoque atual e o insumo que limita', async () => {
    const [capsulas] = capacityMeters(await position())

    expect(capsulas).toMatchObject({ label: 'Cápsulas', display: 'Parado', tone: 'critical' })
    expect(capsulas!.detail).toBe('Item A acabou')
  })

  it('formata quantidade, cobertura e validade', () => {
    expect(formatQuantity(6000, 'un')).toBe('6.000 un')
    expect(formatQuantity(12.5, 'g')).toBe('12,5 g')
    expect(coverageLabel(null)).toBe('Sem consumo')
    expect(coverageLabel(0)).toBe('Esgotado')
    expect(coverageLabel(0.4)).toBe('Menos de 1 dia')
    expect(coverageLabel(12.6)).toBe('13 dias')
    expect(expiryLabel(-3)).toBe('Venceu há 3 dias')
    expect(expiryLabel(0)).toBe('Vence hoje')
    expect(expiryLabel(1)).toBe('Vence amanhã')
    expect(expiryLabel(20)).toBe('Vence em 20 dias')
  })

  it('exporta os itens em CSV e monta o PDF', async () => {
    const data = await position()
    const rows = stockCsv(data.items)

    expect(rows[0]).toEqual(['Código', 'Item', 'Categoria', 'Situação', 'Estoque', 'Unidade', 'Consumo por dia', 'Cobertura (dias)', 'Mínimo', 'Reposição (dias)', 'Próxima validade'])
    expect(rows[1]!.slice(0, 4)).toEqual(['A', 'Item A', 'Embalagem', 'Ruptura'])

    const report = stockReport(data, data.items, { demo: true, filters: 'todas as categorias' })
    expect(report.title).toBe('Estoque do laboratório')
    expect(report.subtitle).toBe('Posição de 09/12/2026, todas as categorias')
    expect(report.sections.map((s) => s.kind)).toEqual(['stats', 'meters', 'table', 'table'])
  })
})

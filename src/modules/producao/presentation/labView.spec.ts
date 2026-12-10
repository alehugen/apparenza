import { ok } from '@/shared/domain/result'
import { getLabOverview, type LabOverview } from '../application/production'
import { labColumns, labIndicators, labReport, sectorMeters } from './labView'

async function overview(): Promise<LabOverview> {
  const result = await getLabOverview(
    {
      sectors: async () =>
        ok([
          { id: 'capsulas', name: 'Cápsulas', dailyCapacity: 100 },
          { id: 'cremes', name: 'Semissólidos', dailyCapacity: 50 },
        ]),
      production: async (from) =>
        ok(
          from.startsWith('2026-11')
            ? [
                { date: '2026-11-03', sectorId: 'capsulas', formulas: 97 },
                { date: '2026-11-03', sectorId: 'cremes', formulas: 20 },
              ]
            : [{ date: '2026-10-05', sectorId: 'capsulas', formulas: 50 }],
        ),
      stock: async () => ok([]),
    },
    { year: 2026, month: 11 },
  )
  if (!result.ok) throw new Error()
  return result.value
}

describe('labView', () => {
  it('monta os indicadores do mês com comparação', async () => {
    const indicators = labIndicators(await overview())

    expect(indicators.map((i) => i.label)).toEqual(['Fórmulas produzidas', 'Média por dia útil', 'Uso da capacidade', 'Dia de pico'])
    expect(indicators[0]).toMatchObject({ value: '117', change: 1.34 })
    expect(indicators[2]).toMatchObject({ value: '78,0%', caption: 'De 150 fórmulas por dia' })
  })

  it('marca o setor perto do limite', async () => {
    const meters = sectorMeters(await overview())

    expect(meters.map((m) => [m.label, m.display, m.tone])).toEqual([
      ['Cápsulas', '97%', 'critical'],
      ['Semissólidos', '40%', 'ok'],
    ])
    expect(meters[0]!.detail).toBe('97 de 100 fórmulas por dia útil')
  })

  it('monta as colunas e o PDF', async () => {
    const data = await overview()

    expect(labColumns(data)).toHaveLength(30)
    const report = labReport(data, { demo: true })
    expect(report.subtitle).toBe('Novembro de 2026, comparado com outubro')
    expect(report.sections.map((s) => s.kind)).toEqual(['stats', 'columns', 'meters', 'table'])
  })
})

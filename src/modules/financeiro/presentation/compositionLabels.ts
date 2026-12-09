import type { ChartColor } from '@/shared/ui/segmented-bar'
import type { CompositionKey } from '../domain/financeSummary'

/** Nome e cor de cada parte, na ordem fixa da paleta validada (adjacentes distinguíveis). */
export const compositionLabels: Record<CompositionKey, { label: string; color: ChartColor }> = {
  cost: { label: 'Custo de matéria-prima', color: 'chart-1' },
  fixedCost: { label: 'Custo fixo', color: 'chart-2' },
  additional: { label: 'Adicional', color: 'chart-3' },
  netMargin: { label: 'Margem líquida', color: 'chart-4' },
}

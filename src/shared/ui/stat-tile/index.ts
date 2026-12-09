export { default as StatTile } from './StatTile.vue'

/** Dados de um indicador, prontos para `<StatTile v-bind>` e para o PDF. */
export interface StatIndicator {
  label: string
  value: string
  caption?: string
  change: number | null
  higherIsBetter: boolean
}

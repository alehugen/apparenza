<script setup lang="ts">
import VisAxis from '@unovis/vue/components/axis'
import VisGroupedBar, { VisGroupedBarSelectors } from '@unovis/vue/components/grouped-bar'
import VisTooltip from '@unovis/vue/components/tooltip'
import VisXYContainer from '@unovis/vue/containers/xy-container'
import { tooltipHtml, type ColumnDatum } from './columnChart'

const props = withDefaults(
  defineProps<{
    data: ColumnDatum[]
    /** Descrição para leitor de tela; os valores ficam na tabela do ChartCard. */
    label: string
    formatAxis: (value: number) => string
    /** Índices marcados no eixo x; sem isso, todos. */
    ticks?: number[]
    height?: number
  }>(),
  { ticks: undefined, height: 260 },
)

const x = (_datum: ColumnDatum, index: number) => index
const y = [(datum: ColumnDatum) => datum.value]
// Série única: cor do slot 1 da paleta validada (themes.css).
const color = () => 'var(--chart-1)'
const xTick = (index: number | Date) => props.data[Number(index)]?.tick ?? ''
const yTick = (value: number | Date) => props.formatAxis(Number(value))
const triggers = { [VisGroupedBarSelectors.bar]: tooltipHtml }

// Eixos e grade com os tokens do design system: hairline sólida, um tom acima da superfície.
const chartVars = {
  '--vis-font-family': 'var(--font-sans)',
  '--vis-axis-font-family': 'var(--font-sans)',
  '--vis-axis-grid-color': 'var(--border)',
  '--vis-axis-domain-color': 'var(--border)',
  '--vis-axis-tick-label-color': 'var(--muted-foreground)',
  '--vis-axis-tick-label-font-size': '12px',
  '--vis-tooltip-background-color': 'transparent',
  '--vis-tooltip-border-color': 'transparent',
  '--vis-tooltip-shadow-color': 'transparent',
  '--vis-tooltip-padding': '0px',
  '--vis-grouped-bar-hover-stroke-width': '0px',
}
</script>

<template>
  <div
    role="img"
    :aria-label="label"
    :style="chartVars"
  >
    <VisXYContainer
      :data="data"
      :height="height"
      :margin="{ top: 8, right: 4, bottom: 0, left: 0 }"
    >
      <VisGroupedBar
        :x="x"
        :y="y"
        :color="color"
        :group-max-width="24"
        :group-padding="0.2"
        :rounded-corners="4"
      />
      <VisAxis
        type="x"
        :tick-values="ticks ?? data.map((_, index) => index)"
        :tick-format="xTick"
        :tick-line="false"
        :grid-line="false"
      />
      <VisAxis
        type="y"
        :num-ticks="4"
        :tick-format="yTick"
        :tick-line="false"
        :domain-line="false"
        grid-line
      />
      <VisTooltip :triggers="triggers" />
    </VisXYContainer>
  </div>
</template>

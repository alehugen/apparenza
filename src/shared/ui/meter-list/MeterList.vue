<script setup lang="ts">
import { PhWarning, PhWarningCircle } from '@phosphor-icons/vue'

export type MeterTone = 'ok' | 'warning' | 'critical'

export interface MeterRow {
  key: string
  label: string
  /** Quanto a barra enche (0 a 1; acima de 1 fica cheia). */
  value: number
  /** O número da linha (ex.: "12 dias", "87%"). */
  display: string
  detail?: string
  tone: MeterTone
}

defineProps<{ rows: MeterRow[]; label: string }>()

// Severidade com cor + ícone + texto (skill dataviz: status nunca só pela cor).
const tones: Record<MeterTone, { fill: string; text: string; label: string }> = {
  ok: { fill: 'bg-chart-1', text: '', label: '' },
  warning: { fill: 'bg-warning', text: 'text-warning', label: 'Atenção' },
  critical: { fill: 'bg-destructive', text: 'text-destructive', label: 'Crítico' },
}

const width = (value: number) => `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`
const accessibleName = (row: MeterRow) =>
  `${row.label}: ${row.display}${row.tone === 'ok' ? '' : `, ${tones[row.tone].label.toLowerCase()}`}${row.detail ? `. ${row.detail}` : ''}`
</script>

<template>
  <ul
    :aria-label="label"
    class="divide-y"
  >
    <li
      v-for="row in rows"
      :key="row.key"
      :aria-label="accessibleName(row)"
      class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 py-3 first:pt-0 last:pb-0"
    >
      <span class="truncate font-medium">{{ row.label }}</span>
      <span class="text-right font-semibold tabular-nums">{{ row.display }}</span>
      <span class="col-span-2 h-2.5 overflow-hidden rounded-full bg-muted">
        <span
          data-test="fill"
          class="block h-full rounded-full transition-[width] duration-700 ease-soft"
          :class="tones[row.tone].fill"
          :style="{ width: width(row.value) }"
        />
      </span>
      <span
        v-if="row.detail || row.tone !== 'ok'"
        class="col-span-2 flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <span
          v-if="row.tone !== 'ok'"
          class="inline-flex items-center gap-1 font-medium"
          :class="tones[row.tone].text"
        >
          <component
            :is="row.tone === 'critical' ? PhWarningCircle : PhWarning"
            class="size-4"
            weight="bold"
            aria-hidden="true"
          />
          {{ tones[row.tone].label }}
        </span>
        <span
          v-if="row.detail"
          class="truncate"
        >{{ row.detail }}</span>
      </span>
    </li>
  </ul>
</template>

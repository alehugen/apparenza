<script setup lang="ts">
import { computed } from 'vue'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/ui/tooltip'

export interface RankedBarRow {
  label: string
  value: number
  /** O único número na ponta da barra (ex.: "85%"). */
  display: string
  /** Detalhe para tooltip e leitor de tela (ex.: "R$ 560 mil · 2.400 vendas"). */
  detail?: string
}

const props = defineProps<{ rows: RankedBarRow[]; label: string }>()

// Barras ranqueadas numa só cor (série única): o comprimento já mostra a grandeza.
const max = computed(() => Math.max(0, ...props.rows.map((row) => row.value)))
const width = (value: number) => `${max.value === 0 ? 0 : (value / max.value) * 100}%`
const accessibleName = (row: RankedBarRow) => `${row.label}: ${row.display}${row.detail ? `, ${row.detail}` : ''}`
</script>

<template>
  <TooltipProvider :delay-duration="100">
    <ul
      :aria-label="label"
      class="space-y-1"
    >
      <Tooltip
        v-for="row in rows"
        :key="row.label"
        :disabled="!row.detail"
      >
        <TooltipTrigger as-child>
          <li
            tabindex="0"
            :aria-label="accessibleName(row)"
            class="group grid grid-cols-[minmax(5.5rem,8rem)_1fr_3.5rem] items-center gap-3 rounded-lg px-2 py-1.5 text-sm outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span class="truncate text-foreground">{{ row.label }}</span>
            <span class="h-3">
              <span
                data-test="bar"
                class="block h-full min-w-0.5 rounded-r-mark bg-chart-1 transition-[width,filter] duration-700 ease-soft group-hover:brightness-110"
                :style="{ width: width(row.value) }"
              />
            </span>
            <span class="text-right text-muted-foreground tabular-nums">{{ row.display }}</span>
          </li>
        </TooltipTrigger>
        <TooltipContent side="top">
          <span class="font-semibold">{{ row.detail }}</span>
          <span class="opacity-80">{{ row.label }}</span>
        </TooltipContent>
      </Tooltip>
    </ul>
  </TooltipProvider>
</template>

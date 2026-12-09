<script setup lang="ts">
import { computed } from 'vue'
import { formatPercent } from '@/shared/lib/format'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/ui/tooltip'

export type ChartColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'

export interface SegmentedBarPart {
  key: string
  label: string
  /** Fração do todo (0 a 1). */
  share: number
  /** Valor formatado, mostrado na legenda e no tooltip. */
  amount: string
  color: ChartColor
}

const props = defineProps<{ parts: SegmentedBarPart[]; label: string }>()

// Classes completas para o Tailwind encontrar.
const fills: Record<ChartColor, string> = {
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
  'chart-5': 'bg-chart-5',
}

const visible = computed(() => props.parts.filter((part) => part.share > 0))
// shortcut: estima se o percentual cabe pela fatia (>= 10%) em vez de medir o texto; medir se o card encolher muito.
const fits = (part: SegmentedBarPart) => part.share >= 0.1
const describe = (part: SegmentedBarPart) => `${part.label}: ${formatPercent(part.share, 0)}, ${part.amount}`
</script>

<template>
  <TooltipProvider :delay-duration="100">
    <!-- A legenda se adapta à largura do card (container query), não à da tela. -->
    <div class="@container">
      <div
        role="group"
        :aria-label="label"
        class="flex h-7 gap-0.5"
      >
        <Tooltip
          v-for="part in visible"
          :key="part.key"
        >
          <TooltipTrigger as-child>
            <div
              data-test="segment"
              role="img"
              tabindex="0"
              :aria-label="describe(part)"
              class="flex min-w-1 basis-0 items-center overflow-visible rounded-mark px-2 text-xs font-medium whitespace-nowrap text-chart-label transition-[filter] duration-200 outline-none hover:brightness-110 focus-visible:ring-3 focus-visible:ring-ring/50"
              :class="fills[part.color]"
              :style="{ flexGrow: part.share }"
            >
              <template v-if="fits(part)">
                {{ formatPercent(part.share, 0) }}
              </template>
            </div>
          </TooltipTrigger>
          <TooltipContent side="top">
            <span class="font-semibold">{{ part.amount }}</span>
            <span class="opacity-80">{{ part.label }} · {{ formatPercent(part.share, 0) }}</span>
          </TooltipContent>
        </Tooltip>
      </div>

      <ul
        data-test="legend"
        class="mt-5 grid gap-x-6 gap-y-2.5 text-sm @md:grid-cols-2"
      >
        <li
          v-for="part in parts"
          :key="part.key"
          class="flex items-center gap-2"
        >
          <span
            class="size-2.5 shrink-0 rounded-xs"
            :class="fills[part.color]"
            aria-hidden="true"
          />
          <span
            data-test="legend-label"
            class="min-w-0 flex-1 truncate text-foreground"
            :title="part.label"
          >{{ part.label }}</span>
          <span
            data-test="legend-amount"
            class="shrink-0 text-muted-foreground tabular-nums whitespace-nowrap"
          >{{ part.amount }}</span>
        </li>
      </ul>
    </div>
  </TooltipProvider>
</template>

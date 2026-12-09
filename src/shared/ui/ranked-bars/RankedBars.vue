<script setup lang="ts">
import { computed } from 'vue'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/ui/tooltip'

export interface RankedBarRow {
  /** Identificador devolvido em `select`; sem ele, vale o rótulo. */
  key?: string | number
  label: string
  value: number
  /** O único número na ponta da barra (ex.: "85%"). */
  display: string
  /** Detalhe para tooltip e leitor de tela (ex.: "R$ 560 mil · 2.400 vendas"). */
  detail?: string
}

const props = defineProps<{
  rows: RankedBarRow[]
  label: string
  /** Ênfase: só esta linha (pela chave ou rótulo) usa a cor da série; as outras ficam em cinza. */
  highlight?: string | number | null
  /** Linhas clicáveis: emitem `select` com a chave. */
  selectable?: boolean
}>()
const emit = defineEmits<{ select: [key: string | number] }>()

const keyOf = (row: RankedBarRow) => row.key ?? row.label
const isMuted = (row: RankedBarRow) => props.highlight != null && keyOf(row) !== props.highlight
function choose(row: RankedBarRow) {
  if (props.selectable) emit('select', keyOf(row))
}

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
        :key="keyOf(row)"
        :disabled="!row.detail"
      >
        <TooltipTrigger as-child>
          <li
            tabindex="0"
            :role="selectable ? 'button' : undefined"
            :aria-pressed="selectable ? highlight === keyOf(row) : undefined"
            :aria-label="accessibleName(row)"
            :class="selectable && 'cursor-pointer'"
            class="group grid grid-cols-[minmax(5.5rem,8rem)_1fr_3.5rem] items-center gap-3 rounded-lg px-2 py-1.5 text-sm outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
            @click="choose(row)"
            @keydown.enter.prevent="choose(row)"
            @keydown.space.prevent="choose(row)"
          >
            <span class="truncate text-foreground">{{ row.label }}</span>
            <span class="h-3">
              <span
                data-test="bar"
                class="block h-full min-w-0.5 rounded-r-mark transition-[width,filter,background-color] duration-700 ease-soft group-hover:brightness-110"
                :class="isMuted(row) ? 'bg-chart-muted' : 'bg-chart-1'"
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

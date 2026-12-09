<script setup lang="ts">
import { PhArrowDownRight, PhArrowUpRight, PhMinus } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { formatSignedPercent } from '@/shared/lib/format'

const props = withDefaults(
  defineProps<{
    label: string
    value: string
    caption?: string
    /** Variação relativa (0,042 = +4,2%); `null` quando não há base de comparação. */
    change?: number | null
    comparedTo?: string
    /** Se subir é bom (faturamento) ou ruim (custo): define a cor da variação. */
    higherIsBetter?: boolean
    /** Número principal da tela: maior. Só um por tela. */
    hero?: boolean
  }>(),
  { caption: undefined, change: null, comparedTo: 'o mês anterior', higherIsBetter: true, hero: false },
)

const tone = computed(() => {
  if (!props.change) return 'neutral'
  return props.change > 0 === props.higherIsBetter ? 'good' : 'bad'
})
const icon = computed(() => {
  if (!props.change) return PhMinus
  return props.change > 0 ? PhArrowUpRight : PhArrowDownRight
})
</script>

<template>
  <dl class="flex flex-col">
    <dt class="text-sm text-muted-foreground">
      {{ label }}
    </dt>
    <dd
      class="mt-1.5 font-sans font-semibold tracking-tight text-foreground"
      :class="hero ? 'text-5xl leading-none md:text-6xl' : 'text-2xl md:text-3xl'"
    >
      {{ value }}
    </dd>
    <dd
      v-if="caption"
      class="mt-1 text-sm text-muted-foreground"
    >
      {{ caption }}
    </dd>
    <dd
      v-if="change !== null"
      data-test="delta"
      :data-tone="tone"
      class="mt-2 inline-flex items-center gap-1 text-sm font-medium"
      :class="{
        'text-success': tone === 'good',
        'text-destructive': tone === 'bad',
        'text-muted-foreground': tone === 'neutral',
      }"
    >
      <component
        :is="icon"
        class="size-4 shrink-0"
        weight="bold"
        aria-hidden="true"
      />
      {{ formatSignedPercent(change) }}
      <span class="font-normal text-muted-foreground">vs {{ comparedTo }}</span>
    </dd>
  </dl>
</template>

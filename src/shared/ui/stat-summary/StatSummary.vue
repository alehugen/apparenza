<script setup lang="ts">
import { StatTile, type StatIndicator } from '@/shared/ui/stat-tile'

defineProps<{
  /** O primeiro é o número principal da tela; os demais vêm ao lado. */
  indicators: StatIndicator[]
  label: string
  comparedTo?: string
}>()
</script>

<template>
  <section
    :aria-label="label"
    class="grid gap-x-10 gap-y-8 rounded-2xl border bg-card p-6 md:p-8 lg:grid-cols-[1.15fr_2fr]"
  >
    <div
      data-test="hero"
      class="lg:border-r lg:pr-10"
    >
      <StatTile
        v-if="indicators[0]"
        hero
        v-bind="indicators[0]"
        :compared-to="comparedTo"
      />
    </div>
    <div class="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
      <StatTile
        v-for="indicator in indicators.slice(1)"
        :key="indicator.label"
        v-bind="indicator"
        :compared-to="comparedTo"
      />
    </div>
  </section>
</template>

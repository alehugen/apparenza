<script setup lang="ts">
import type { Component } from 'vue'
import { PhDesktop, PhMoon, PhPalette, PhSun } from '@phosphor-icons/vue'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { SYSTEM_THEME } from '@/shared/composables/themes'
import { useTheme } from '@/shared/composables/useTheme'

const { theme, themes, setTheme } = useTheme()

const icons: Record<string, Component> = { light: PhSun, dark: PhMoon, [SYSTEM_THEME]: PhDesktop }
const options = [...themes, { id: SYSTEM_THEME, label: 'Sistema' }]

function onChange(value: unknown) {
  if (typeof value === 'string') setTheme(value)
}
</script>

<template>
  <RadioGroupRoot
    :model-value="theme"
    aria-label="Tema"
    orientation="horizontal"
    class="inline-flex gap-1 rounded-full bg-muted p-1"
    @update:model-value="onChange"
  >
    <RadioGroupItem
      v-for="option in options"
      :key="option.id"
      :value="option.id"
      :aria-label="option.label"
      :title="option.label"
      class="inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-sm md:size-9"
    >
      <component
        :is="icons[option.id] ?? PhPalette"
        class="size-5"
        weight="duotone"
      />
    </RadioGroupItem>
  </RadioGroupRoot>
</template>

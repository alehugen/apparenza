<script setup lang="ts">
import { computed } from 'vue'
import markSvg from './apparenza-mark.svg?raw'

const props = withDefaults(defineProps<{ variant?: 'full' | 'mark'; align?: 'left' | 'center' }>(), {
  variant: 'full',
  align: 'left',
})

const label = 'Apparenza Farmácia de Manipulação'

// O símbolo é desenhado inline: a cor vem de `currentColor` (ex.: class="text-brand").
const markTransform = markSvg.match(/<g transform="([^"]+)"/)?.[1]
const markPaths = [...markSvg.matchAll(/ d="([^"]+)"/g)].map((match) => match[1])

// O logo completo (PNG) é usado como máscara sobre `currentColor`, então também acompanha o tema.
const fullStyle = computed(() => ({
  maskImage: 'url(/brand/apparenza-logo.png)',
  maskSize: 'contain',
  maskRepeat: 'no-repeat',
  maskPosition: props.align === 'left' ? 'left center' : 'center',
}))
</script>

<template>
  <svg
    v-if="variant === 'mark'"
    viewBox="0 0 263 263"
    fill="currentColor"
    role="img"
    :aria-label="label"
    class="block"
  >
    <g :transform="markTransform">
      <path
        v-for="(d, index) in markPaths"
        :key="index"
        :d="d"
      />
    </g>
  </svg>
  <span
    v-else
    role="img"
    :aria-label="label"
    class="block aspect-1442/350 bg-current"
    :style="fullStyle"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ variant?: 'full' | 'mark' }>(), { variant: 'full' })

// O logo é usado como máscara: a cor vem de `currentColor`, então acompanha o tema (ex.: class="text-brand").
const style = computed(() => {
  const src = props.variant === 'full' ? '/brand/apparenza-logo.png' : '/brand/apparenza-mark.svg'
  return { maskImage: `url(${src})`, maskSize: 'contain', maskRepeat: 'no-repeat', maskPosition: 'center' }
})
</script>

<template>
  <span
    role="img"
    aria-label="Apparenza Farmácia de Manipulação"
    class="block bg-current"
    :class="variant === 'full' ? 'aspect-[1442/350]' : 'aspect-square'"
    :style="style"
  />
</template>

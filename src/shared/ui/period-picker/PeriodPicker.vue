<script setup lang="ts">
import { PhCaretLeft, PhCaretRight } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { Button } from '@/shared/ui/button'
import type { Period } from '@/shared/domain/period'

const props = defineProps<{ period: Period; canGoNext: boolean }>()
defineEmits<{ previous: []; next: [] }>()

const label = computed(() => {
  const text = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
    new Date(props.period.year, props.period.month - 1, 1),
  )
  return text.charAt(0).toUpperCase() + text.slice(1)
})
</script>

<template>
  <div
    role="group"
    aria-label="Mês de referência"
    class="inline-flex items-center gap-1 rounded-full border bg-card p-1"
  >
    <Button
      variant="ghost"
      size="icon"
      aria-label="Mês anterior"
      @click="$emit('previous')"
    >
      <PhCaretLeft aria-hidden="true" />
    </Button>
    <span
      aria-live="polite"
      class="min-w-40 px-2 text-center font-medium"
    >{{ label }}</span>
    <Button
      variant="ghost"
      size="icon"
      aria-label="Próximo mês"
      :disabled="!canGoNext"
      @click="$emit('next')"
    >
      <PhCaretRight aria-hidden="true" />
    </Button>
  </div>
</template>

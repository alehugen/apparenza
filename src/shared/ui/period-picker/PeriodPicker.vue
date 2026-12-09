<script setup lang="ts">
import { PhCaretLeft, PhCaretRight } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { formatMonth } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import type { Period } from '@/shared/domain/period'

const props = defineProps<{ period: Period; canGoNext: boolean }>()
defineEmits<{ previous: []; next: [] }>()

const label = computed(() => formatMonth(props.period, { withYear: true }))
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

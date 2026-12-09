<script setup lang="ts">
import { PhArrowsClockwise } from '@phosphor-icons/vue'
import { usePwaUpdate } from '@/shared/composables/usePwaUpdate'
import { Button } from '@/shared/ui/button'

const { needRefresh, update, dismiss } = usePwaUpdate()
</script>

<template>
  <div
    v-if="needRefresh"
    role="status"
    class="fixed inset-x-4 bottom-20 z-40 flex animate-in duration-500 ease-soft fade-in slide-in-from-bottom-4 flex-wrap items-center gap-3 rounded-2xl border bg-popover p-4 text-popover-foreground shadow-lg md:inset-x-auto md:right-6 md:bottom-6 md:max-w-sm"
  >
    <PhArrowsClockwise
      class="size-5 shrink-0 text-primary"
      aria-hidden="true"
    />
    <p class="min-w-0 flex-1 text-sm">
      Nova versão disponível.
    </p>
    <div class="flex gap-2">
      <Button
        data-test="dismiss"
        variant="ghost"
        @click="dismiss"
      >
        Depois
      </Button>
      <Button
        data-test="update"
        @click="update"
      >
        Atualizar
      </Button>
    </div>
  </div>
</template>

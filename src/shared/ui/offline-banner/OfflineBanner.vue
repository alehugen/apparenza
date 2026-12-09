<script setup lang="ts">
import { PhWifiSlash } from '@phosphor-icons/vue'
import { useOnline } from '@/shared/composables/useOnline'

const online = useOnline()
</script>

<template>
  <div
    v-if="!online"
    role="status"
    class="flex items-center justify-center gap-2 bg-warning px-4 py-2 text-sm font-medium text-warning-foreground"
  >
    <PhWifiSlash
      class="size-4 shrink-0"
      weight="bold"
      aria-hidden="true"
    />
    Sem conexão. Ações que precisam de internet ficam indisponíveis até a conexão voltar.
  </div>
</template>

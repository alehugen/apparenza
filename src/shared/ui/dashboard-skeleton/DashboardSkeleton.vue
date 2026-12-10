<script setup lang="ts">
import { Skeleton } from '@/shared/ui/skeleton'

defineProps<{ label: string }>()
</script>

<template>
  <!-- Primeira carga de um painel: esqueleto no formato do resumo e dos gráficos. -->
  <div
    role="status"
    class="space-y-6"
  >
    <span class="sr-only">{{ label }}</span>
    <div class="grid gap-6 rounded-2xl border bg-card p-6 lg:grid-cols-[1.2fr_2fr]">
      <div class="space-y-3">
        <Skeleton class="h-4 w-28" />
        <Skeleton class="h-14 w-56" />
        <Skeleton class="h-4 w-40" />
      </div>
      <div class="grid grid-cols-2 gap-6">
        <div
          v-for="tile in 4"
          :key="tile"
          class="space-y-2"
        >
          <Skeleton class="h-4 w-24" />
          <Skeleton class="h-8 w-32" />
        </div>
      </div>
    </div>
    <div class="grid gap-6 lg:grid-cols-3">
      <Skeleton class="h-80 rounded-2xl lg:col-span-2" />
      <Skeleton class="h-80 rounded-2xl" />
    </div>
  </div>
</template>

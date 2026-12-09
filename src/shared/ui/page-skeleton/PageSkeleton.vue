<script setup lang="ts">
import { Skeleton } from '@/shared/ui/skeleton'
</script>

<template>
  <div
    role="status"
    class="mx-auto max-w-4xl"
  >
    <span class="sr-only">Carregando…</span>
    <Skeleton class="h-4 w-36" />
    <Skeleton class="mt-3 h-9 w-2/3 max-w-md" />
    <Skeleton class="mt-4 h-4 w-full max-w-prose" />
    <Skeleton class="mt-2 h-4 w-4/5 max-w-prose" />
    <div class="mt-10 space-y-3 rounded-2xl border bg-card p-5">
      <div
        v-for="row in 3"
        :key="row"
        class="flex items-center gap-4"
      >
        <Skeleton class="size-11 shrink-0 rounded-full" />
        <div class="flex-1 space-y-2">
          <Skeleton class="h-4 w-40" />
          <Skeleton class="h-3 w-3/4" />
        </div>
      </div>
    </div>
  </div>
</template>

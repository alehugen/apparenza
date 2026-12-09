<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  tabs: { label: string; to: RouteLocationRaw }[]
  /** Nome da navegação para leitor de tela (ex.: "Seções do Financeiro"). */
  label: string
}>()
</script>

<template>
  <nav
    :aria-label="label"
    class="-mt-2 mb-6 flex gap-1 overflow-x-auto border-b"
  >
    <RouterLink
      v-for="tab in tabs"
      :key="tab.label"
      v-slot="{ href, navigate, isExactActive }"
      :to="tab.to"
      custom
    >
      <a
        :href="href"
        :aria-current="isExactActive ? 'page' : undefined"
        class="relative -mb-px inline-flex h-11 shrink-0 items-center px-4 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 after:ease-soft hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:text-foreground aria-[current=page]:after:scale-x-100"
        @click="navigate"
      >
        {{ tab.label }}
      </a>
    </RouterLink>
  </nav>
</template>

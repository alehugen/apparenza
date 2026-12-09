<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { PhArrowLeft } from '@phosphor-icons/vue'

defineProps<{
  title: string
  description?: string
  /** Caminho de volta para telas internas (instalado, o app não tem o botão voltar do navegador). */
  back?: RouteLocationRaw
}>()
</script>

<template>
  <header class="mb-6 flex items-start gap-3 md:mb-8">
    <RouterLink
      v-if="back"
      :to="back"
      aria-label="Voltar"
      class="-ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <PhArrowLeft
        class="size-5"
        aria-hidden="true"
      />
    </RouterLink>
    <div class="min-w-0 flex-1">
      <h1 class="text-2xl leading-tight text-foreground md:text-3xl">
        {{ title }}
      </h1>
      <p
        v-if="description"
        class="mt-1 text-sm text-muted-foreground md:text-base"
      >
        {{ description }}
      </p>
    </div>
    <slot name="actions" />
  </header>
</template>

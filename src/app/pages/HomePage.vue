<script setup lang="ts">
import type { Component } from 'vue'
import { PhArrowRight, PhChartLineUp, PhCoins, PhFlask } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth'
import { useCanOpen } from '../useCanOpen'
import { greetingFor } from './greeting'

interface ModuleEntry {
  name: string
  summary: string
  icon: Component
  /** Rota do módulo; quem vê segue o `meta.roles` dela. */
  route: string
}

const modules: ModuleEntry[] = [
  {
    name: 'Financeiro',
    summary: 'Faturamento, markup e margem do mês, e a agenda de pagamentos.',
    icon: PhCoins,
    route: 'finance',
  },
  {
    name: 'Produção',
    summary: 'Estoque dos insumos no ritmo da produção e capacidade do laboratório.',
    icon: PhFlask,
    route: 'production',
  },
  {
    name: 'Comercial',
    summary: 'Vendas por vendedor, por dia e por semana, com exportação.',
    icon: PhChartLineUp,
    route: 'sales',
  },
]

const auth = useAuthStore()
const now = new Date()
const firstName = computed(() => auth.user?.name.split(' ')[0] ?? '')
const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(now)
const canOpen = useCanOpen()
const visibleModules = computed(() => modules.filter((module) => canOpen(module.route)))
</script>

<template>
  <!-- Entrada orquestrada: saudação e lista chegam em sequência. -->
  <div class="mx-auto max-w-4xl">
    <p class="animate-in text-sm text-muted-foreground duration-500 ease-soft fade-in first-letter:uppercase">
      {{ today }}
    </p>
    <h1 class="mt-1 animate-in text-3xl leading-tight duration-700 ease-soft fill-mode-both delay-75 fade-in slide-in-from-bottom-2 md:text-4xl">
      {{ greetingFor(now.getHours()) }}, {{ firstName }}.
    </h1>
    <p class="mt-3 max-w-prose animate-in text-muted-foreground duration-700 ease-soft fill-mode-both delay-150 fade-in slide-in-from-bottom-2">
      Escolha um módulo para começar.
    </p>

    <section
      aria-labelledby="modulos"
      class="mt-10 md:mt-14"
    >
      <h2
        id="modulos"
        class="animate-in text-xl duration-700 ease-soft fill-mode-both delay-200 fade-in"
      >
        Módulos
      </h2>
      <ul class="mt-4 divide-y rounded-2xl border bg-card">
        <li
          v-for="(module, index) in visibleModules"
          :key="module.name"
          class="animate-in duration-700 ease-soft fill-mode-both fade-in slide-in-from-bottom-3 first:rounded-t-2xl last:rounded-b-2xl"
          :style="{ animationDelay: `${250 + index * 90}ms`, animationDuration: '600ms' }"
        >
          <RouterLink
            :to="{ name: module.route }"
            class="group flex items-center gap-4 rounded-[inherit] px-5 py-5 transition-colors duration-200 ease-soft outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span
              class="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-soft group-hover:scale-110 group-hover:-rotate-6"
            >
              <component
                :is="module.icon"
                class="size-5"
                weight="duotone"
                aria-hidden="true"
              />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block font-heading text-lg">{{ module.name }}</span>
              <span class="mt-0.5 block text-sm text-muted-foreground">{{ module.summary }}</span>
            </span>
            <PhArrowRight
              class="size-5 shrink-0 text-muted-foreground transition-transform duration-300 ease-soft group-hover:translate-x-1 group-hover:text-foreground"
              aria-hidden="true"
            />
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

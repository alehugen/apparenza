<script setup lang="ts">
import type { Component } from 'vue'
import { PhChartLineUp, PhCoins, PhFlask } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { useAuthStore } from '@/modules/auth'
import { greetingFor } from './greeting'

interface UpcomingModule {
  name: string
  summary: string
  icon: Component
}

// shortcut: lista fixa até os módulos existirem; cada um vira item da navegação quando ganhar rota.
const upcoming: UpcomingModule[] = [
  { name: 'Financeiro', summary: 'Markup, custo dos produtos e indicadores do mês.', icon: PhCoins },
  { name: 'Produção', summary: 'Estoque e capacidade de produção do laboratório.', icon: PhFlask },
  { name: 'Comercial', summary: 'Vendas por vendedor, por dia, semana e mês.', icon: PhChartLineUp },
]

const auth = useAuthStore()
const now = new Date()
const firstName = computed(() => auth.user?.name.split(' ')[0] ?? '')
const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(now)
</script>

<template>
  <div class="mx-auto max-w-4xl">
    <p class="text-sm text-muted-foreground first-letter:uppercase">
      {{ today }}
    </p>
    <h1 class="mt-1 text-3xl leading-tight md:text-4xl">
      {{ greetingFor(now.getHours()) }}, {{ firstName }}.
    </h1>
    <p class="mt-3 max-w-prose text-muted-foreground">
      Este é o ponto de partida do hub. Os painéis abaixo entram aqui conforme forem ficando prontos.
    </p>

    <section
      aria-labelledby="modulos"
      class="mt-10 md:mt-14"
    >
      <h2
        id="modulos"
        class="text-xl"
      >
        Em construção
      </h2>
      <ul class="mt-4 divide-y rounded-2xl border bg-card">
        <li
          v-for="module in upcoming"
          :key="module.name"
          class="flex items-start gap-4 px-5 py-5"
        >
          <span class="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <component
              :is="module.icon"
              class="size-5"
              weight="duotone"
              aria-hidden="true"
            />
          </span>
          <div>
            <h3 class="font-heading text-lg">
              {{ module.name }}
            </h3>
            <p class="mt-0.5 text-sm text-muted-foreground">
              {{ module.summary }}
            </p>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

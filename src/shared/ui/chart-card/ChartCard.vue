<script setup lang="ts">
import { PhChartBar, PhTable } from '@phosphor-icons/vue'
import { ref, useId } from 'vue'
import { Button } from '@/shared/ui/button'

defineProps<{ title: string; description?: string }>()

const titleId = useId()
// Todo gráfico tem a tabela como alternativa acessível (skill dataviz).
const showTable = ref(false)
</script>

<template>
  <section
    :aria-labelledby="titleId"
    class="rounded-2xl border bg-card p-5 text-card-foreground md:p-6"
  >
    <header class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div class="min-w-0">
        <h2
          :id="titleId"
          class="text-lg leading-snug"
        >
          {{ title }}
        </h2>
        <p
          v-if="description"
          class="mt-0.5 text-sm text-muted-foreground"
        >
          {{ description }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <slot name="actions" />
        <Button
          data-test="toggle-view"
          variant="ghost"
          class="-mr-2 text-muted-foreground"
          :aria-pressed="showTable"
          @click="showTable = !showTable"
        >
          <component
            :is="showTable ? PhChartBar : PhTable"
            aria-hidden="true"
          />
          {{ showTable ? 'Ver gráfico' : 'Ver como tabela' }}
        </Button>
      </div>
    </header>
    <div class="mt-5">
      <div
        v-if="showTable"
        class="overflow-x-auto"
      >
        <slot name="table" />
      </div>
      <slot v-else />
    </div>
  </section>
</template>

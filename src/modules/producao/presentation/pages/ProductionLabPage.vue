<script setup lang="ts">
import { PhArrowClockwise, PhFilePdf, PhFlask, PhSpinnerGap, PhWarningCircle } from '@phosphor-icons/vue'
import { computed, onMounted, ref } from 'vue'
import { formatInteger, formatLongDate, formatMonth, formatPercent } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ChartCard } from '@/shared/ui/chart-card'
import { FilterBar } from '@/shared/ui/filter-bar'
import { ColumnChart } from '@/shared/ui/column-chart'
import { MeterList } from '@/shared/ui/meter-list'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { PeriodPicker } from '@/shared/ui/period-picker'
import { Skeleton } from '@/shared/ui/skeleton'
import { StatTile } from '@/shared/ui/stat-tile'
import { isProductionDemo, useLabStore } from '../..'
import { labColumns, labComparedTo, labIndicators, labReport, labReportFilename, labTicks, sectorMeters } from '../labView'
import { productionTabs } from '../productionTabs'

const store = useLabStore()

onMounted(() => {
  if (!store.overview) void store.load()
})

const overview = computed(() => store.overview)
const indicators = computed(() => (overview.value ? labIndicators(overview.value) : []))
const vs = computed(() => (overview.value ? labComparedTo(overview.value) : ''))
const hasProduction = computed(() => (overview.value?.summary.formulas ?? 0) > 0)

const exporting = ref(false)
async function exportPdf() {
  if (!overview.value) return
  exporting.value = true
  try {
    await exportReportPdf(labReport(overview.value, { demo: isProductionDemo }), labReportFilename(overview.value.period))
  } finally {
    exporting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <PageHeader
      title="Produção"
      description="Fórmulas produzidas e uso da capacidade de cada setor do laboratório."
    />
    <PageTabs
      :tabs="productionTabs"
      label="Seções da Produção"
    />

    <FilterBar>
      <PeriodPicker
        :period="store.period"
        :can-go-next="store.canGoNext"
        @previous="store.goToPrevious()"
        @next="store.goToNext()"
      />
      <Badge
        v-if="isProductionDemo"
        variant="secondary"
        class="h-8 gap-1.5 rounded-full px-3"
      >
        <PhFlask aria-hidden="true" />
        Dados de demonstração
      </Badge>
      <Button
        data-test="export-pdf"
        variant="outline"
        class="ml-auto"
        :disabled="!hasProduction || exporting"
        @click="exportPdf"
      >
        <component
          :is="exporting ? PhSpinnerGap : PhFilePdf"
          :class="exporting && 'animate-spin'"
          aria-hidden="true"
        />
        {{ exporting ? 'Gerando PDF…' : 'Exportar PDF' }}
      </Button>
    </FilterBar>

    <Alert
      v-if="store.status === 'error'"
      variant="destructive"
      class="mb-6"
    >
      <PhWarningCircle aria-hidden="true" />
      <AlertTitle>{{ store.error }}</AlertTitle>
      <AlertDescription>
        <Button
          variant="outline"
          class="mt-2"
          @click="store.load()"
        >
          <PhArrowClockwise aria-hidden="true" />
          Tentar de novo
        </Button>
      </AlertDescription>
    </Alert>

    <div
      v-if="!overview && store.status === 'loading'"
      role="status"
      class="space-y-6"
    >
      <span class="sr-only">Carregando a produção…</span>
      <Skeleton class="h-40 rounded-2xl" />
      <Skeleton class="h-80 rounded-2xl" />
    </div>

    <div
      v-else-if="overview"
      class="transition-opacity duration-300 ease-soft"
      :class="store.refreshing && 'pointer-events-none opacity-50'"
      :aria-busy="store.refreshing"
    >
      <div
        v-if="!hasProduction"
        class="rounded-2xl border bg-card p-8 text-center"
      >
        <h2 class="text-xl">
          Nenhuma produção registrada em {{ formatMonth(overview.period) }}
        </h2>
        <p class="mt-2 text-muted-foreground">
          Os números aparecem aqui assim que o laboratório registrar as primeiras fórmulas do mês.
        </p>
      </div>

      <template v-else>
        <section
          aria-label="Resumo da produção"
          class="grid gap-x-10 gap-y-8 rounded-2xl border bg-card p-6 md:p-8 lg:grid-cols-[1.15fr_2fr]"
        >
          <div
            data-test="hero"
            class="lg:border-r lg:pr-10"
          >
            <StatTile
              v-if="indicators[0]"
              hero
              v-bind="indicators[0]"
              :compared-to="vs"
            />
          </div>
          <div class="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
            <StatTile
              v-for="indicator in indicators.slice(1)"
              :key="indicator.label"
              v-bind="indicator"
              :compared-to="vs"
            />
          </div>
        </section>

        <div class="mt-6 grid gap-6 lg:grid-cols-5">
          <ChartCard
            class="lg:col-span-3"
            title="Fórmulas por dia"
            description="Soma de todos os setores. Passe o mouse para ver o dia."
          >
            <ColumnChart
              :data="labColumns(overview)"
              :ticks="labTicks(overview)"
              :format-axis="formatInteger"
              label="Gráfico de colunas das fórmulas produzidas por dia. Os valores estão em Ver como tabela."
            />
            <template #table>
              <table class="w-full text-sm">
                <thead class="text-left text-muted-foreground">
                  <tr class="border-b">
                    <th class="py-2 font-medium">
                      Dia
                    </th>
                    <th class="py-2 text-right font-medium">
                      Fórmulas
                    </th>
                  </tr>
                </thead>
                <tbody class="tabular-nums">
                  <tr
                    v-for="day in overview.daily"
                    :key="day.date"
                    class="border-b last:border-0"
                  >
                    <td class="py-1.5">
                      {{ formatLongDate(day.date) }}
                    </td>
                    <td class="py-1.5 text-right">
                      {{ formatInteger(day.formulas) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </template>
          </ChartCard>

          <ChartCard
            class="lg:col-span-2"
            title="Uso da capacidade por setor"
            description="Média por dia útil contra a capacidade de referência de cada setor."
          >
            <MeterList
              :rows="sectorMeters(overview)"
              label="Uso da capacidade por setor"
            />
            <template #table>
              <table class="w-full text-sm">
                <thead class="text-left text-muted-foreground">
                  <tr class="border-b">
                    <th class="py-2 font-medium">
                      Setor
                    </th>
                    <th class="py-2 text-right font-medium">
                      Fórmulas
                    </th>
                    <th class="py-2 text-right font-medium">
                      Uso
                    </th>
                  </tr>
                </thead>
                <tbody class="tabular-nums">
                  <tr
                    v-for="load in overview.loads"
                    :key="load.sector.id"
                    class="border-b last:border-0"
                  >
                    <td class="py-1.5">
                      {{ load.sector.name }}
                    </td>
                    <td class="py-1.5 text-right">
                      {{ formatInteger(load.formulas) }}
                    </td>
                    <td class="py-1.5 text-right">
                      {{ load.utilization === null ? '—' : formatPercent(load.utilization) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </template>
          </ChartCard>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PhArrowClockwise, PhFilePdf, PhFlask, PhSpinnerGap, PhWarningCircle } from '@phosphor-icons/vue'
import { computed, onMounted, ref } from 'vue'
import { formatCurrency, formatInteger, formatMonth, formatPercent } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ChartCard } from '@/shared/ui/chart-card'
import { FilterBar } from '@/shared/ui/filter-bar'
import { ColumnChart, dayLabel, dayTicks } from '@/shared/ui/column-chart'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { PeriodPicker } from '@/shared/ui/period-picker'
import { RankedBars } from '@/shared/ui/ranked-bars'
import { SegmentedBar } from '@/shared/ui/segmented-bar'
import { Skeleton } from '@/shared/ui/skeleton'
import { StatTile } from '@/shared/ui/stat-tile'
import { isFinanceDemo, useFinanceStore } from '../..'
import { compositionLabels } from '../compositionLabels'
import { financeTabs } from '../financeTabs'
import {
  channelRows,
  comparedTo,
  compositionParts,
  dailyColumns,
  financeIndicators,
  financeReport,
  financeReportFilename,
  formatAxisCurrency,
} from '../financeView'

const store = useFinanceStore()

// Volta para a tela sem recarregar o que já está na memória.
onMounted(() => {
  if (!store.overview) void store.load()
})

const overview = computed(() => store.overview)
const summary = computed(() => overview.value?.summary)
const hasSales = computed(() => (summary.value?.items ?? 0) > 0)
const indicators = computed(() => (overview.value ? financeIndicators(overview.value) : []))
const vs = computed(() => (overview.value ? comparedTo(overview.value) : ''))

const exporting = ref(false)
async function exportPdf() {
  if (!overview.value) return
  exporting.value = true
  try {
    await exportReportPdf(financeReport(overview.value, { demo: isFinanceDemo }), financeReportFilename(overview.value.period))
  } finally {
    exporting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <PageHeader
      title="Financeiro"
      description="Faturamento, custos e markup do mês."
    />
    <PageTabs
      :tabs="financeTabs"
      label="Seções do Financeiro"
    />

    <!-- Filtros numa linha só, acima de tudo o que eles afetam. -->
    <FilterBar>
      <PeriodPicker
        :period="store.period"
        :can-go-next="store.canGoNext"
        @previous="store.goToPrevious()"
        @next="store.goToNext()"
      />
      <Badge
        v-if="isFinanceDemo"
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
        :disabled="!hasSales || exporting"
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

    <!-- Primeira carga: esqueleto no formato do painel. -->
    <div
      v-if="!overview && store.status === 'loading'"
      role="status"
      class="space-y-6"
    >
      <span class="sr-only">Carregando o painel financeiro…</span>
      <div class="grid gap-6 rounded-2xl border bg-card p-6 lg:grid-cols-[1.2fr_2fr]">
        <div class="space-y-3">
          <Skeleton class="h-4 w-28" />
          <Skeleton class="h-14 w-64" />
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

    <div
      v-else-if="overview && summary"
      class="transition-opacity duration-300 ease-soft"
      :class="store.refreshing && 'pointer-events-none opacity-50'"
      :aria-busy="store.refreshing"
    >
      <div
        v-if="!hasSales"
        class="rounded-2xl border bg-card p-8 text-center"
      >
        <h2 class="text-xl">
          Ainda não há vendas em {{ formatMonth(overview.period) }}
        </h2>
        <p class="mt-2 text-muted-foreground">
          Os números aparecem aqui assim que as primeiras vendas do mês forem registradas.
        </p>
      </div>

      <template v-else>
        <section
          aria-label="Resumo do mês"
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

        <div class="mt-6 grid gap-6 lg:grid-cols-3">
          <ChartCard
            class="lg:col-span-2"
            title="Faturamento por dia"
            description="Soma das vendas de cada dia. Passe o mouse para ver o valor."
          >
            <ColumnChart
              :data="dailyColumns(overview)"
              :ticks="dayTicks(overview.daily.length)"
              :format-axis="formatAxisCurrency"
              label="Gráfico de colunas do faturamento por dia. Os valores estão em Ver como tabela."
            />
            <template #table>
              <table class="w-full text-sm">
                <thead class="text-left text-muted-foreground">
                  <tr class="border-b">
                    <th class="py-2 font-medium">
                      Dia
                    </th>
                    <th class="py-2 text-right font-medium">
                      Faturamento
                    </th>
                    <th class="py-2 text-right font-medium">
                      Vendas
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
                      {{ dayLabel(day.date) }}
                    </td>
                    <td class="py-1.5 text-right">
                      {{ formatCurrency(day.revenue) }}
                    </td>
                    <td class="py-1.5 text-right">
                      {{ formatInteger(day.sales) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </template>
          </ChartCard>

          <ChartCard
            title="Para onde vai o faturamento"
            description="Cada parte como fração do faturamento do mês."
          >
            <SegmentedBar
              :parts="compositionParts(overview)"
              label="Composição do faturamento"
            />
            <p
              v-if="summary.netMargin < 0"
              class="mt-4 text-sm text-destructive"
            >
              Os custos passaram o faturamento: prejuízo de {{ formatCurrency(-summary.netMargin) }}.
            </p>
            <template #table>
              <table class="w-full text-sm">
                <thead class="text-left text-muted-foreground">
                  <tr class="border-b">
                    <th class="py-2 font-medium">
                      Parte
                    </th>
                    <th class="py-2 text-right font-medium">
                      Valor
                    </th>
                    <th class="py-2 text-right font-medium">
                      Fatia
                    </th>
                  </tr>
                </thead>
                <tbody class="tabular-nums">
                  <tr
                    v-for="part in overview.composition"
                    :key="part.key"
                    class="border-b last:border-0"
                  >
                    <td class="py-1.5">
                      {{ compositionLabels[part.key].label }}
                    </td>
                    <td class="py-1.5 text-right">
                      {{ formatCurrency(part.value) }}
                    </td>
                    <td class="py-1.5 text-right">
                      {{ formatPercent(part.share) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </template>
          </ChartCard>
        </div>

        <ChartCard
          class="mt-6"
          title="Faturamento por canal"
          description="Participação de cada canal de origem no faturamento do mês."
        >
          <RankedBars
            :rows="channelRows(overview)"
            label="Faturamento por canal"
          />
          <template #table>
            <table class="w-full text-sm">
              <thead class="text-left text-muted-foreground">
                <tr class="border-b">
                  <th class="py-2 font-medium">
                    Canal
                  </th>
                  <th class="py-2 text-right font-medium">
                    Faturamento
                  </th>
                  <th class="py-2 text-right font-medium">
                    Vendas
                  </th>
                  <th class="py-2 text-right font-medium">
                    Participação
                  </th>
                </tr>
              </thead>
              <tbody class="tabular-nums">
                <tr
                  v-for="channel in overview.channels"
                  :key="channel.channel"
                  class="border-b last:border-0"
                >
                  <td class="py-1.5">
                    {{ channel.channel }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatCurrency(channel.revenue) }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatInteger(channel.sales) }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatPercent(channel.share, 2) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </template>
        </ChartCard>
      </template>
    </div>
  </div>
</template>

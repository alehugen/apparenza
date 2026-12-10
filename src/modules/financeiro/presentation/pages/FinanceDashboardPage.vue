<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { formatCurrency, formatMonth } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { ChartCard } from '@/shared/ui/chart-card'
import { ColumnChart } from '@/shared/ui/column-chart'
import { DashboardSkeleton } from '@/shared/ui/dashboard-skeleton'
import { DataTable } from '@/shared/ui/data-table'
import { DemoBadge } from '@/shared/ui/demo-badge'
import { ExportButton } from '@/shared/ui/export-button'
import { FilterBar } from '@/shared/ui/filter-bar'
import { LoadError } from '@/shared/ui/load-error'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { PeriodPicker } from '@/shared/ui/period-picker'
import { RankedBars } from '@/shared/ui/ranked-bars'
import { SegmentedBar } from '@/shared/ui/segmented-bar'
import { StatSummary } from '@/shared/ui/stat-summary'
import { isFinanceDemo, useFinanceStore } from '../..'
import { financeTabs } from '../financeTabs'
import {
  channelRows,
  channelTable,
  comparedTo,
  compositionParts,
  compositionTable,
  dailyColumns,
  dailyTable,
  dailyTicks,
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
const hasSales = computed(() => (overview.value?.summary.items ?? 0) > 0)

function exportPdf() {
  if (!overview.value) return
  return exportReportPdf(financeReport(overview.value, { demo: isFinanceDemo }), financeReportFilename(overview.value.period))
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

    <FilterBar>
      <PeriodPicker
        :period="store.period"
        :can-go-next="store.canGoNext"
        @previous="store.goToPrevious()"
        @next="store.goToNext()"
      />
      <DemoBadge v-if="isFinanceDemo" />
      <ExportButton
        data-test="export-pdf"
        format="pdf"
        class="ml-auto"
        :disabled="!hasSales"
        :action="exportPdf"
      />
    </FilterBar>

    <LoadError
      v-if="store.status === 'error' && store.error"
      :message="store.error"
      @retry="store.load()"
    />

    <DashboardSkeleton
      v-if="!overview && store.status === 'loading'"
      label="Carregando o painel financeiro…"
    />

    <div
      v-else-if="overview"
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
        <StatSummary
          label="Resumo do mês"
          :indicators="financeIndicators(overview)"
          :compared-to="comparedTo(overview)"
        />

        <div class="mt-6 grid gap-6 lg:grid-cols-3">
          <ChartCard
            class="lg:col-span-2"
            title="Faturamento por dia"
            description="Soma das vendas de cada dia. Passe o mouse para ver o valor."
          >
            <ColumnChart
              :data="dailyColumns(overview)"
              :ticks="dailyTicks(overview)"
              :format-axis="formatAxisCurrency"
              label="Gráfico de colunas do faturamento por dia. Os valores estão em Ver como tabela."
            />
            <template #table>
              <DataTable v-bind="dailyTable(overview)" />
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
              v-if="overview.summary.netMargin < 0"
              class="mt-4 text-sm text-destructive"
            >
              Os custos passaram o faturamento: prejuízo de {{ formatCurrency(-overview.summary.netMargin) }}.
            </p>
            <template #table>
              <DataTable v-bind="compositionTable(overview)" />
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
            <DataTable v-bind="channelTable(overview)" />
          </template>
        </ChartCard>
      </template>
    </div>
  </div>
</template>

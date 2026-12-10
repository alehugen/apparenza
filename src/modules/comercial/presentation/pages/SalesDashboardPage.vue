<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { downloadCsv, toCsv } from '@/shared/lib/csv'
import { formatInteger, formatMonth } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { ChartCard } from '@/shared/ui/chart-card'
import { ColumnChart } from '@/shared/ui/column-chart'
import { DashboardSkeleton } from '@/shared/ui/dashboard-skeleton'
import { DataTable } from '@/shared/ui/data-table'
import { DemoBadge } from '@/shared/ui/demo-badge'
import { ExportButton } from '@/shared/ui/export-button'
import { FilterBar } from '@/shared/ui/filter-bar'
import { FilterSelect } from '@/shared/ui/filter-select'
import { LoadError } from '@/shared/ui/load-error'
import { PageHeader } from '@/shared/ui/page-header'
import { PeriodPicker } from '@/shared/ui/period-picker'
import { RankedBars } from '@/shared/ui/ranked-bars'
import { StatSummary } from '@/shared/ui/stat-summary'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { isSalesDemo, useSalesStore } from '../..'
import {
  bucketTable,
  comparedTo,
  salesIndicators,
  salesReport,
  salesReportFilename,
  selectedSeller,
  sellerRows,
  sellerTable,
  trendColumns,
  trendTicks,
} from '../salesView'
import { sellerReport, sellerReportFilename } from '../sellerReport'

const store = useSalesStore()

// Volta para a tela sem recarregar o que já está na memória.
onMounted(() => {
  if (!store.overview) void store.load()
})

const overview = computed(() => store.overview)
const filteredSeller = computed(() => (overview.value ? selectedSeller(overview.value) : null))
const hasSales = computed(() => {
  const summary = overview.value?.summary
  return (summary?.sales ?? 0) + (summary?.cancelled.sales ?? 0) > 0
})

const sellerOptions = computed(() => store.sellerOptions.map((seller) => ({ value: String(seller.code), label: seller.name })))
const sellerFilter = computed({
  get: () => (store.sellerCode === null ? null : String(store.sellerCode)),
  set: (value: string | null) => void store.selectSeller(value === null ? null : Number(value)),
})

const granularity = computed({
  get: () => store.granularity,
  // O grupo de botões permite desmarcar; sem valor, mantém o atual.
  set: (value: unknown) => {
    if (value === 'day' || value === 'week') store.granularity = value
  },
})

function toggleSeller(code: string | number) {
  void store.selectSeller(code === store.sellerCode ? null : Number(code))
}

function exportCsv() {
  if (!overview.value) return
  downloadCsv(sellerReportFilename(overview.value.period), toCsv(sellerReport(overview.value.sellers)))
}

function exportPdf() {
  if (!overview.value) return
  const report = salesReport(overview.value, { granularity: store.granularity, demo: isSalesDemo })
  return exportReportPdf(report, salesReportFilename(overview.value.period))
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <PageHeader
      title="Comercial"
      description="Vendas do mês por vendedor, por dia e por semana."
    />

    <FilterBar>
      <PeriodPicker
        :period="store.period"
        :can-go-next="store.canGoNext"
        @previous="store.goToPrevious()"
        @next="store.goToNext()"
      />
      <FilterSelect
        v-model="sellerFilter"
        :options="sellerOptions"
        all-label="Todos os vendedores"
        label="Vendedor"
      />
      <DemoBadge v-if="isSalesDemo" />
      <div class="ml-auto flex gap-2">
        <ExportButton
          data-test="export"
          format="csv"
          :disabled="!overview"
          title="Baixa o ranking de vendedores do mês (todos os vendedores)"
          :action="exportCsv"
        />
        <ExportButton
          data-test="export-pdf"
          format="pdf"
          :disabled="!hasSales"
          :action="exportPdf"
        />
      </div>
    </FilterBar>

    <LoadError
      v-if="store.status === 'error' && store.error"
      :message="store.error"
      @retry="store.load()"
    />

    <DashboardSkeleton
      v-if="!overview && store.status === 'loading'"
      label="Carregando as vendas…"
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
          Nenhuma venda em {{ formatMonth(overview.period) }}{{ filteredSeller ? ` para ${filteredSeller.name}` : '' }}
        </h2>
        <p class="mt-2 text-muted-foreground">
          Escolha outro mês ou outro vendedor no filtro acima.
        </p>
      </div>

      <template v-else>
        <StatSummary
          label="Resumo das vendas"
          :indicators="salesIndicators(overview)"
          :compared-to="comparedTo(overview)"
        />

        <ChartCard
          class="mt-6"
          :title="store.granularity === 'day' ? 'Vendas por dia' : 'Vendas por semana'"
          description="Vendas não canceladas. Passe o mouse para ver o faturamento."
        >
          <template #actions>
            <ToggleGroup
              v-model="granularity"
              type="single"
              variant="outline"
              aria-label="Agrupamento"
            >
              <ToggleGroupItem
                value="day"
                aria-label="Agrupar por dia"
              >
                Dia
              </ToggleGroupItem>
              <ToggleGroupItem
                value="week"
                aria-label="Agrupar por semana"
              >
                Semana
              </ToggleGroupItem>
            </ToggleGroup>
          </template>
          <ColumnChart
            :key="store.granularity"
            :data="trendColumns(overview, store.granularity)"
            :ticks="trendTicks(overview, store.granularity)"
            :format-axis="formatInteger"
            :label="`Gráfico de colunas das vendas por ${store.granularity === 'day' ? 'dia' : 'semana'}. Os valores estão em Ver como tabela.`"
          />
          <template #table>
            <DataTable v-bind="bucketTable(overview, store.granularity)" />
          </template>
        </ChartCard>

        <ChartCard
          class="mt-6"
          title="Vendedores"
          description="Vendas de cada vendedor no mês. Clique num vendedor para filtrar o painel."
        >
          <RankedBars
            :rows="sellerRows(overview)"
            :highlight="store.sellerCode"
            selectable
            label="Vendas por vendedor"
            @select="toggleSeller"
          />
          <template #table>
            <DataTable v-bind="sellerTable(overview)" />
          </template>
        </ChartCard>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { formatInteger, formatMonth } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { ChartCard } from '@/shared/ui/chart-card'
import { ColumnChart } from '@/shared/ui/column-chart'
import { DashboardSkeleton } from '@/shared/ui/dashboard-skeleton'
import { DataTable } from '@/shared/ui/data-table'
import { DemoBadge } from '@/shared/ui/demo-badge'
import { ExportButton } from '@/shared/ui/export-button'
import { FilterBar } from '@/shared/ui/filter-bar'
import { LoadError } from '@/shared/ui/load-error'
import { MeterList } from '@/shared/ui/meter-list'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { PeriodPicker } from '@/shared/ui/period-picker'
import { StatSummary } from '@/shared/ui/stat-summary'
import { isProductionDemo, useLabStore } from '../..'
import {
  labColumns,
  labComparedTo,
  labDailyTable,
  labIndicators,
  labReport,
  labReportFilename,
  labTicks,
  sectorMeters,
  sectorTable,
} from '../labView'
import { productionTabs } from '../productionTabs'

const store = useLabStore()

onMounted(() => {
  if (!store.overview) void store.load()
})

const overview = computed(() => store.overview)
const hasProduction = computed(() => (overview.value?.summary.formulas ?? 0) > 0)

function exportPdf() {
  if (!overview.value) return
  return exportReportPdf(labReport(overview.value, { demo: isProductionDemo }), labReportFilename(overview.value.period))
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
      <DemoBadge v-if="isProductionDemo" />
      <ExportButton
        data-test="export-pdf"
        format="pdf"
        class="ml-auto"
        :disabled="!hasProduction"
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
      label="Carregando a produção…"
    />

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
        <StatSummary
          label="Resumo da produção"
          :indicators="labIndicators(overview)"
          :compared-to="labComparedTo(overview)"
        />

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
              <DataTable v-bind="labDailyTable(overview)" />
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
              <DataTable v-bind="sectorTable(overview)" />
            </template>
          </ChartCard>
        </div>
      </template>
    </div>
  </div>
</template>

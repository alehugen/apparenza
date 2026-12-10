<script setup lang="ts">
import { PhArrowClockwise, PhDownloadSimple, PhFilePdf, PhFlask, PhSpinnerGap, PhWarningCircle } from '@phosphor-icons/vue'
import { computed, onMounted, ref } from 'vue'
import { downloadCsv, toCsv } from '@/shared/lib/csv'
import { formatCurrency, formatInteger, formatMonth } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ChartCard } from '@/shared/ui/chart-card'
import { FilterBar } from '@/shared/ui/filter-bar'
import { ColumnChart } from '@/shared/ui/column-chart'
import { PageHeader } from '@/shared/ui/page-header'
import { PeriodPicker } from '@/shared/ui/period-picker'
import { RankedBars } from '@/shared/ui/ranked-bars'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { StatTile } from '@/shared/ui/stat-tile'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { isSalesDemo, useSalesStore } from '../..'
import {
  bucketLabel,
  bucketsOf,
  comparedTo,
  salesIndicators,
  salesReport,
  salesReportFilename,
  selectedSeller,
  sellerRows,
  trendColumns,
  trendTicks,
} from '../salesView'
import { sellerReport, sellerReportFilename } from '../sellerReport'

const ALL_SELLERS = 'todos'

const store = useSalesStore()

// Volta para a tela sem recarregar o que já está na memória.
onMounted(() => {
  if (!store.overview) void store.load()
})

const overview = computed(() => store.overview)
const summary = computed(() => overview.value?.summary)
const filteredSeller = computed(() => (overview.value ? selectedSeller(overview.value) : null))
const indicators = computed(() => (overview.value ? salesIndicators(overview.value) : []))
const vs = computed(() => (overview.value ? comparedTo(overview.value) : ''))
const hasSales = computed(() => (summary.value?.sales ?? 0) + (summary.value?.cancelled.sales ?? 0) > 0)

const sellerFilter = computed({
  get: () => (store.sellerCode === null ? ALL_SELLERS : String(store.sellerCode)),
  set: (value: string) => void store.selectSeller(value === ALL_SELLERS ? null : Number(value)),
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

const exporting = ref(false)
async function exportPdf() {
  if (!overview.value) return
  exporting.value = true
  try {
    const report = salesReport(overview.value, { granularity: store.granularity, demo: isSalesDemo })
    await exportReportPdf(report, salesReportFilename(overview.value.period))
  } finally {
    exporting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <PageHeader
      title="Comercial"
      description="Vendas do mês por vendedor, por dia e por semana."
    />

    <!-- Filtros numa linha só, acima de tudo o que eles afetam. -->
    <FilterBar>
      <PeriodPicker
        :period="store.period"
        :can-go-next="store.canGoNext"
        @previous="store.goToPrevious()"
        @next="store.goToNext()"
      />
      <Select v-model="sellerFilter">
        <SelectTrigger
          aria-label="Vendedor"
          class="w-56 rounded-full bg-card"
        >
          <SelectValue placeholder="Todos os vendedores" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem :value="ALL_SELLERS">
            Todos os vendedores
          </SelectItem>
          <SelectItem
            v-for="seller in store.sellerOptions"
            :key="seller.code"
            :value="String(seller.code)"
          >
            {{ seller.name }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Badge
        v-if="isSalesDemo"
        variant="secondary"
        class="h-8 gap-1.5 rounded-full px-3"
      >
        <PhFlask aria-hidden="true" />
        Dados de demonstração
      </Badge>
      <div class="ml-auto flex gap-2">
        <Button
          data-test="export"
          variant="outline"
          :disabled="!overview"
          title="Baixa o ranking de vendedores do mês (todos os vendedores)"
          @click="exportCsv"
        >
          <PhDownloadSimple aria-hidden="true" />
          Exportar CSV
        </Button>
        <Button
          data-test="export-pdf"
          variant="outline"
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
      </div>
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
      <span class="sr-only">Carregando as vendas…</span>
      <div class="grid gap-6 rounded-2xl border bg-card p-6 lg:grid-cols-[1.2fr_2fr]">
        <div class="space-y-3">
          <Skeleton class="h-4 w-28" />
          <Skeleton class="h-14 w-48" />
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
      <Skeleton class="h-80 rounded-2xl" />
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
          Nenhuma venda em {{ formatMonth(overview.period) }}{{ filteredSeller ? ` para ${filteredSeller.name}` : '' }}
        </h2>
        <p class="mt-2 text-muted-foreground">
          Escolha outro mês ou outro vendedor no filtro acima.
        </p>
      </div>

      <template v-else>
        <section
          aria-label="Resumo das vendas"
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
            <table class="w-full text-sm">
              <thead class="text-left text-muted-foreground">
                <tr class="border-b">
                  <th class="py-2 font-medium">
                    {{ store.granularity === 'day' ? 'Dia' : 'Semana' }}
                  </th>
                  <th class="py-2 text-right font-medium">
                    Vendas
                  </th>
                  <th class="py-2 text-right font-medium">
                    Faturamento
                  </th>
                </tr>
              </thead>
              <tbody class="tabular-nums">
                <tr
                  v-for="bucket in bucketsOf(overview, store.granularity)"
                  :key="bucket.start"
                  class="border-b last:border-0"
                >
                  <td class="py-1.5">
                    {{ bucketLabel(bucket, store.granularity) }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatInteger(bucket.sales) }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatCurrency(bucket.revenue) }}
                  </td>
                </tr>
              </tbody>
            </table>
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
            <table class="w-full text-sm">
              <thead class="text-left text-muted-foreground">
                <tr class="border-b">
                  <th class="py-2 font-medium">
                    Vendedor
                  </th>
                  <th class="py-2 text-right font-medium">
                    Vendas
                  </th>
                  <th class="py-2 text-right font-medium">
                    Faturamento
                  </th>
                  <th class="py-2 text-right font-medium">
                    Ticket médio
                  </th>
                  <th class="py-2 text-right font-medium">
                    Canceladas
                  </th>
                </tr>
              </thead>
              <tbody class="tabular-nums">
                <tr
                  v-for="seller in overview.sellers"
                  :key="seller.code"
                  class="border-b last:border-0"
                >
                  <td class="py-1.5">
                    {{ seller.name }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatInteger(seller.sales) }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatCurrency(seller.revenue) }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ seller.averageTicket !== null ? formatCurrency(seller.averageTicket) : '—' }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatInteger(seller.cancelled.sales) }}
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

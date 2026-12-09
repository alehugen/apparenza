<script setup lang="ts">
import { PhArrowClockwise, PhDownloadSimple, PhFlask, PhWarningCircle } from '@phosphor-icons/vue'
import { computed, onMounted } from 'vue'
import { previousPeriod, type Period } from '@/shared/domain/period'
import { downloadCsv, toCsv } from '@/shared/lib/csv'
import { formatCurrency, formatInteger, formatLongDate, formatPercent } from '@/shared/lib/format'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ChartCard } from '@/shared/ui/chart-card'
import { ColumnChart, dayLabel, dayTicks } from '@/shared/ui/column-chart'
import { PageHeader } from '@/shared/ui/page-header'
import { PeriodPicker } from '@/shared/ui/period-picker'
import { RankedBars } from '@/shared/ui/ranked-bars'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { StatTile } from '@/shared/ui/stat-tile'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { isSalesDemo, useSalesStore } from '../..'
import type { SalesBucket } from '../../domain/salesSummary'
import { sellerReport, sellerReportFilename } from '../sellerReport'

const ALL_SELLERS = 'todos'

const store = useSalesStore()

// Volta para a tela sem recarregar o que já está na memória.
onMounted(() => {
  if (!store.overview) void store.load()
})

const monthName = (period: Period) =>
  new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date(period.year, period.month - 1, 1))

const overview = computed(() => store.overview)
const summary = computed(() => overview.value?.summary)
const previous = computed(() => overview.value?.previous ?? null)
const comparedTo = computed(() => (overview.value ? monthName(previousPeriod(overview.value.period)) : ''))
const selectedSeller = computed(() => overview.value?.sellers.find((seller) => seller.code === store.sellerCode))
const hasSales = computed(() => (summary.value?.sales ?? 0) + (summary.value?.cancelled.sales ?? 0) > 0)

const change = (now: number | null | undefined, before: number | null | undefined) =>
  now == null || !before ? null : (now - before) / before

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

const shortDay = (date: string) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00`))
const bucketLabel = (bucket: SalesBucket) =>
  store.granularity === 'day' ? formatLongDate(bucket.start) : `Semana de ${shortDay(bucket.start)} a ${shortDay(bucket.end)}`

const buckets = computed(() => (store.granularity === 'day' ? overview.value?.daily : overview.value?.weekly) ?? [])
const trendColumns = computed(() =>
  buckets.value.map((bucket) => ({
    tick: store.granularity === 'day' ? dayLabel(bucket.start) : `${dayLabel(bucket.start)}–${dayLabel(bucket.end)}`,
    value: bucket.sales,
    title: bucket.sales > 0 ? `${formatInteger(bucket.sales)} vendas` : 'Sem vendas',
    subtitle: bucketLabel(bucket),
    detail: bucket.sales > 0 ? formatCurrency(bucket.revenue) : undefined,
  })),
)
const trendTicks = computed(() => (store.granularity === 'day' ? dayTicks(trendColumns.value.length) : undefined))

const sellerRows = computed(() =>
  (overview.value?.sellers ?? []).map((seller) => ({
    key: seller.code,
    label: seller.name,
    value: seller.sales,
    display: formatInteger(seller.sales),
    detail: [
      formatCurrency(seller.revenue),
      seller.averageTicket !== null ? `ticket de ${formatCurrency(seller.averageTicket)}` : null,
      seller.cancelled.sales > 0 ? `${formatInteger(seller.cancelled.sales)} canceladas` : null,
    ]
      .filter(Boolean)
      .join(', '),
  })),
)

function toggleSeller(code: string | number) {
  void store.selectSeller(code === store.sellerCode ? null : Number(code))
}

function exportReport() {
  if (!overview.value) return
  downloadCsv(sellerReportFilename(overview.value.period), toCsv(sellerReport(overview.value.sellers)))
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <PageHeader
      title="Comercial"
      description="Vendas do mês por vendedor, por dia e por semana."
    />

    <!-- Filtros numa linha só, acima de tudo o que eles afetam. -->
    <div class="mb-6 flex flex-wrap items-center gap-3">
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
      <Button
        data-test="export"
        variant="outline"
        class="ml-auto"
        :disabled="!overview"
        title="Baixa o ranking de vendedores do mês (todos os vendedores)"
        @click="exportReport"
      >
        <PhDownloadSimple aria-hidden="true" />
        Exportar CSV
      </Button>
    </div>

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
          Nenhuma venda em {{ monthName(overview.period) }}{{ selectedSeller ? ` para ${selectedSeller.name}` : '' }}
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
              hero
              :label="selectedSeller ? `Vendas de ${selectedSeller.name}` : 'Vendas'"
              :value="formatInteger(summary.sales)"
              :caption="summary.cancelled.sales > 0 ? `Sem contar ${formatInteger(summary.cancelled.sales)} canceladas` : 'Nenhuma venda cancelada'"
              :change="change(summary.sales, previous?.sales)"
              :compared-to="comparedTo"
            />
          </div>
          <div class="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
            <StatTile
              label="Ticket médio"
              :value="summary.averageTicket !== null ? formatCurrency(summary.averageTicket) : '—'"
              caption="Faturamento ÷ vendas"
              :change="change(summary.averageTicket, previous?.averageTicket)"
              :compared-to="comparedTo"
            />
            <StatTile
              label="Faturamento"
              :value="formatCurrency(summary.revenue, { compact: true })"
              :caption="summary.agreement.sales > 0 ? `${formatCurrency(summary.agreement.revenue, { compact: true })} em convênio` : undefined"
              :change="change(summary.revenue, previous?.revenue)"
              :compared-to="comparedTo"
            />
            <StatTile
              label="Recebido"
              :value="formatCurrency(summary.paid.revenue, { compact: true })"
              :caption="`${formatCurrency(summary.pending.revenue, { compact: true })} pendentes em ${formatInteger(summary.pending.sales)} vendas`"
              :change="change(summary.paid.revenue, previous?.paid.revenue)"
              :compared-to="comparedTo"
            />
            <StatTile
              label="Perdido em cancelamentos"
              :value="formatCurrency(summary.cancelled.revenue, { compact: true })"
              :caption="summary.cancellationRate !== null ? `${formatInteger(summary.cancelled.sales)} vendas, ${formatPercent(summary.cancellationRate)} do total` : undefined"
              :change="change(summary.cancelled.revenue, previous?.cancelled.revenue)"
              :compared-to="comparedTo"
              :higher-is-better="false"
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
            :data="trendColumns"
            :ticks="trendTicks"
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
                  v-for="bucket in buckets"
                  :key="bucket.start"
                  class="border-b last:border-0"
                >
                  <td class="py-1.5">
                    {{ bucketLabel(bucket) }}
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
            :rows="sellerRows"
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

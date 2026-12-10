<script setup lang="ts">
import {
  PhArrowClockwise,
  PhCheckCircle,
  PhDownloadSimple,
  PhFilePdf,
  PhFlask,
  PhMagnifyingGlass,
  PhSpinnerGap,
  PhWarning,
  PhWarningCircle,
} from '@phosphor-icons/vue'
import { computed, nextTick, onMounted, ref } from 'vue'
import { downloadCsv, toCsv } from '@/shared/lib/csv'
import { formatInteger } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ChartCard } from '@/shared/ui/chart-card'
import { FilterBar } from '@/shared/ui/filter-bar'
import { Input } from '@/shared/ui/input'
import { MeterList } from '@/shared/ui/meter-list'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { StatTile } from '@/shared/ui/stat-tile'
import { isProductionDemo, useStockStore } from '../..'
import type { StockSeverity } from '../../domain/stockAnalysis'
import { productionTabs } from '../productionTabs'
import {
  capacityMeters,
  consumptionLabel,
  coverageLabel,
  expiryLabel,
  formatQuantity,
  severityLabels,
  stockCsv,
  stockCsvFilename,
  stockIndicators,
  stockReport,
  stockReportFilename,
} from '../stockView'

const ALL = 'todas'

const store = useStockStore()

onMounted(() => {
  if (!store.position) void store.load()
})

const position = computed(() => store.position)
const indicators = computed(() => (position.value ? stockIndicators(position.value) : []))
const meters = computed(() => (position.value ? capacityMeters(position.value) : []))
const urgent = computed(() => (position.value ? position.value.counts.rupture + position.value.counts.critical : 0))
const stoppedSectors = computed(() =>
  (position.value?.capacity ?? []).filter((row) => row.formulas === 0).map((row) => row.sector.name),
)

const categoryFilter = computed({
  get: () => store.category ?? ALL,
  set: (value: string) => (store.category = value === ALL ? null : value),
})
const filtersLabel = computed(() =>
  [store.category ?? 'todas as categorias', store.onlyAttention ? 'só itens que pedem atenção' : null, store.search.trim() ? `busca "${store.search.trim()}"` : null]
    .filter(Boolean)
    .join(', '),
)

// Selo de situação: cor + ícone + texto.
const badges: Record<StockSeverity, { variant: 'destructive' | 'outline'; class: string; icon: typeof PhWarning }> = {
  rupture: { variant: 'destructive', class: 'bg-destructive text-background', icon: PhWarningCircle },
  critical: { variant: 'outline', class: 'border-destructive/40 text-destructive', icon: PhWarningCircle },
  warning: { variant: 'outline', class: 'border-transparent bg-warning text-warning-foreground', icon: PhWarning },
  ok: { variant: 'outline', class: 'text-muted-foreground', icon: PhCheckCircle },
}

const itemsSection = ref<HTMLElement | null>(null)
async function showUrgent() {
  store.onlyAttention = true
  await nextTick()
  itemsSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function exportCsv() {
  if (!position.value) return
  downloadCsv(stockCsvFilename(position.value.today), toCsv(stockCsv(store.visibleItems)))
}

const exporting = ref(false)
async function exportPdf() {
  if (!position.value) return
  exporting.value = true
  try {
    const report = stockReport(position.value, store.visibleItems, { demo: isProductionDemo, filters: filtersLabel.value })
    await exportReportPdf(report, stockReportFilename(position.value.today))
  } finally {
    exporting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <PageHeader
      title="Produção"
      description="Estoque dos insumos no ritmo da produção do laboratório."
    />
    <PageTabs
      :tabs="productionTabs"
      label="Seções da Produção"
    />

    <!-- Filtros numa linha só: valem para a lista e as exportações. -->
    <FilterBar>
      <Select v-model="categoryFilter">
        <SelectTrigger
          aria-label="Categoria"
          class="w-52 rounded-full bg-card"
        >
          <SelectValue placeholder="Todas as categorias" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem :value="ALL">
            Todas as categorias
          </SelectItem>
          <SelectItem
            v-for="category in position?.categories ?? []"
            :key="category"
            :value="category"
          >
            {{ category }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        :aria-pressed="store.onlyAttention"
        :class="store.onlyAttention && 'border-primary bg-secondary text-secondary-foreground'"
        @click="store.onlyAttention = !store.onlyAttention"
      >
        <PhWarning aria-hidden="true" />
        Só o que pede atenção
      </Button>
      <div class="relative w-64">
        <PhMagnifyingGlass
          class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          v-model="store.search"
          type="search"
          aria-label="Buscar item"
          placeholder="Buscar item ou código"
          class="rounded-full pl-10"
        />
      </div>
      <Badge
        v-if="isProductionDemo"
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
          :disabled="!position"
          @click="exportCsv"
        >
          <PhDownloadSimple aria-hidden="true" />
          Exportar CSV
        </Button>
        <Button
          data-test="export-pdf"
          variant="outline"
          :disabled="!position || exporting"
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

    <div
      v-if="!position && store.status === 'loading'"
      role="status"
      class="space-y-6"
    >
      <span class="sr-only">Carregando o estoque…</span>
      <Skeleton class="h-40 rounded-2xl" />
      <div class="grid gap-6 lg:grid-cols-3">
        <Skeleton class="h-72 rounded-2xl lg:col-span-2" />
        <Skeleton class="h-72 rounded-2xl" />
      </div>
    </div>

    <template v-else-if="position">
      <!-- Status crítico: ícone + texto, nunca só cor. -->
      <Alert
        v-if="urgent > 0"
        data-test="stock-alert"
        variant="destructive"
        class="mb-6 animate-in duration-500 ease-soft fade-in slide-in-from-top-1"
      >
        <PhWarningCircle aria-hidden="true" />
        <AlertTitle>
          {{ formatInteger(position.counts.rupture) }} em ruptura e
          {{ formatInteger(position.counts.critical) }} {{ position.counts.critical === 1 ? 'crítico' : 'críticos' }}.
          <template v-if="stoppedSectors.length">
            {{ stoppedSectors.join(' e ') }} {{ stoppedSectors.length === 1 ? 'está parado' : 'estão parados' }} por falta de insumo.
          </template>
        </AlertTitle>
        <AlertDescription>
          <Button
            variant="outline"
            class="mt-2"
            @click="showUrgent"
          >
            Ver itens
          </Button>
        </AlertDescription>
      </Alert>

      <section
        aria-label="Resumo do estoque"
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
          />
        </div>
        <div class="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
          <StatTile
            v-for="indicator in indicators.slice(1)"
            :key="indicator.label"
            v-bind="indicator"
          />
        </div>
      </section>

      <div class="mt-6 grid gap-6 lg:grid-cols-5">
        <ChartCard
          class="lg:col-span-3"
          title="Quanto cada setor produz com o estoque atual"
          description="Dias de produção no ritmo dos últimos 30 dias, até o primeiro insumo acabar."
        >
          <MeterList
            :rows="meters"
            label="Capacidade de cada setor com o estoque atual"
          />
          <template #table>
            <table class="w-full text-sm">
              <thead class="text-left text-muted-foreground">
                <tr class="border-b">
                  <th class="py-2 font-medium">
                    Setor
                  </th>
                  <th class="py-2 text-right font-medium">
                    Fórmulas por dia
                  </th>
                  <th class="py-2 text-right font-medium">
                    Fórmulas possíveis
                  </th>
                  <th class="py-2 font-medium">
                    Limitado por
                  </th>
                </tr>
              </thead>
              <tbody class="tabular-nums">
                <tr
                  v-for="row in position.capacity"
                  :key="row.sector.id"
                  class="border-b last:border-0"
                >
                  <td class="py-1.5">
                    {{ row.sector.name }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatInteger(Math.round(row.averagePerDay)) }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ row.formulas === null ? '—' : formatInteger(row.formulas) }}
                  </td>
                  <td class="py-1.5">
                    {{ row.bottleneck?.name ?? '—' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </template>
        </ChartCard>

        <section
          aria-labelledby="lotes-titulo"
          class="rounded-2xl border bg-card p-5 md:p-6 lg:col-span-2"
        >
          <h2
            id="lotes-titulo"
            class="text-lg"
          >
            Lotes vencendo
          </h2>
          <p class="mt-0.5 text-sm text-muted-foreground">
            Lotes com saldo que vencem nos próximos 60 dias.
          </p>
          <p
            v-if="position.expiring.length === 0"
            class="mt-5 text-sm text-muted-foreground"
          >
            Nenhum lote vence nos próximos 60 dias.
          </p>
          <ul
            v-else
            class="mt-4 divide-y"
          >
            <li
              v-for="entry in position.expiring"
              :key="entry.lot.lot"
              class="flex items-start justify-between gap-3 py-2.5"
            >
              <div class="min-w-0">
                <p class="truncate text-sm font-medium">
                  {{ entry.item.name }}
                </p>
                <p class="text-xs text-muted-foreground">
                  Lote {{ entry.lot.lot }}, {{ formatQuantity(entry.lot.quantity, entry.item.unit) }}
                </p>
              </div>
              <span
                class="inline-flex shrink-0 items-center gap-1 text-xs font-medium"
                :class="entry.daysLeft < 0 ? 'text-destructive' : entry.daysLeft <= 15 ? 'text-warning' : 'text-muted-foreground'"
              >
                <PhWarningCircle
                  v-if="entry.daysLeft <= 15"
                  class="size-4"
                  aria-hidden="true"
                />
                {{ expiryLabel(entry.daysLeft) }}
              </span>
            </li>
          </ul>
        </section>
      </div>

      <section
        ref="itemsSection"
        aria-labelledby="itens-titulo"
        class="mt-6 scroll-mt-36 md:scroll-mt-24 rounded-2xl border bg-card p-5 md:p-6"
      >
        <header class="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="itens-titulo"
            class="text-lg"
          >
            Itens
          </h2>
          <p class="text-sm text-muted-foreground">
            {{ formatInteger(store.visibleItems.length) }} de {{ formatInteger(position.items.length) }}, do mais urgente ao mais folgado
          </p>
        </header>

        <p
          v-if="store.visibleItems.length === 0"
          class="mt-6 rounded-xl bg-muted/50 p-6 text-center text-sm text-muted-foreground"
        >
          Nenhum item com esses filtros.
        </p>

        <div
          v-else
          class="mt-4 overflow-x-auto"
        >
          <table class="w-full min-w-[44rem] text-sm">
            <thead class="text-left text-muted-foreground">
              <tr class="border-b">
                <th class="py-2 pr-3 font-medium">
                  Item
                </th>
                <th class="py-2 pr-3 font-medium">
                  Situação
                </th>
                <th class="py-2 pr-3 text-right font-medium">
                  Estoque
                </th>
                <th class="py-2 pr-3 text-right font-medium">
                  Consumo
                </th>
                <th class="py-2 pr-3 text-right font-medium">
                  Cobertura
                </th>
                <th class="py-2 text-right font-medium">
                  Reposição
                </th>
              </tr>
            </thead>
            <tbody class="tabular-nums">
              <tr
                v-for="row in store.visibleItems"
                :key="row.item.code"
                data-test="stock-row"
                class="border-b transition-colors duration-200 last:border-0 hover:bg-muted/40"
              >
                <td class="py-2.5 pr-3">
                  <p class="font-medium">
                    {{ row.item.name }}
                  </p>
                  <p class="text-xs text-muted-foreground">
                    {{ row.item.code }}, {{ row.item.category }}
                  </p>
                </td>
                <td class="py-2.5 pr-3">
                  <Badge
                    :variant="badges[row.severity].variant"
                    class="gap-1"
                    :class="badges[row.severity].class"
                  >
                    <component
                      :is="badges[row.severity].icon"
                      aria-hidden="true"
                    />
                    {{ severityLabels[row.severity] }}
                  </Badge>
                </td>
                <td class="py-2.5 pr-3 text-right">
                  {{ formatQuantity(row.item.quantity, row.item.unit) }}
                  <p class="text-xs text-muted-foreground">
                    mín. {{ formatQuantity(row.item.minimum, row.item.unit) }}
                  </p>
                </td>
                <td class="py-2.5 pr-3 text-right">
                  {{ consumptionLabel(row) }}
                </td>
                <td class="py-2.5 pr-3 text-right font-medium">
                  {{ coverageLabel(row.coverageDays) }}
                </td>
                <td class="py-2.5 text-right text-muted-foreground">
                  {{ row.item.leadTimeDays }} dias
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>

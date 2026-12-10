<script setup lang="ts">
import {
  PhArrowClockwise,
  PhClock,
  PhDownloadSimple,
  PhFilePdf,
  PhFlask,
  PhSpinnerGap,
  PhWarningCircle,
} from '@phosphor-icons/vue'
import { computed, nextTick, onMounted, ref } from 'vue'
import { downloadCsv, toCsv } from '@/shared/lib/csv'
import { formatCurrency, formatInteger, formatLongDate, formatPercent } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ChartCard } from '@/shared/ui/chart-card'
import { FilterBar } from '@/shared/ui/filter-bar'
import { ColumnChart } from '@/shared/ui/column-chart'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { RankedBars } from '@/shared/ui/ranked-bars'
import { SegmentedBar } from '@/shared/ui/segmented-bar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { StatTile } from '@/shared/ui/stat-tile'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { isFinanceDemo, usePayablesStore } from '../..'
import type { DueWindow } from '../../domain/paymentSchedule'
import { financeTabs } from '../financeTabs'
import {
  accountParts,
  dueLabel,
  installmentLabel,
  payablesCsv,
  payablesCsvFilename,
  payablesIndicators,
  payablesReport,
  payablesReportFilename,
  supplierRows,
  weeklyColumns,
  windowLabels,
} from '../payablesView'

const ALL = 'todas'
const WINDOWS: { value: DueWindow; label: string }[] = [
  { value: 'overdue', label: 'Vencidas' },
  { value: 'next7', label: '7 dias' },
  { value: 'next30', label: '30 dias' },
  { value: 'all', label: 'Tudo' },
]

const store = usePayablesStore()

onMounted(() => {
  if (!store.schedule) void store.load()
})

const schedule = computed(() => store.schedule)
const summary = computed(() => schedule.value?.summary)
const indicators = computed(() => (schedule.value ? payablesIndicators(schedule.value) : []))

const branchFilter = computed({
  get: () => store.branch ?? ALL,
  set: (value: string) => (store.branch = value === ALL ? null : value),
})
const accountFilter = computed({
  get: () => store.account ?? ALL,
  set: (value: string) => (store.account = value === ALL ? null : value),
})
const dueWindow = computed({
  get: () => store.window,
  // O grupo de botões permite desmarcar; sem valor, mantém o atual.
  set: (value: unknown) => {
    if (WINDOWS.some((option) => option.value === value)) store.window = value as DueWindow
  },
})

const agendaSection = ref<HTMLElement | null>(null)
async function showOverdue() {
  store.window = 'overdue'
  await nextTick()
  agendaSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function exportCsv() {
  if (!schedule.value) return
  downloadCsv(payablesCsvFilename(schedule.value.today), toCsv(payablesCsv(schedule.value)))
}

const exporting = ref(false)
async function exportPdf() {
  if (!schedule.value) return
  exporting.value = true
  try {
    await exportReportPdf(payablesReport(schedule.value, { demo: isFinanceDemo }), payablesReportFilename(schedule.value.today))
  } finally {
    exporting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <PageHeader
      title="Financeiro"
      description="Parcelas a pagar, da agenda que o sistema gera ao lançar as notas."
    />
    <PageTabs
      :tabs="financeTabs"
      label="Seções do Financeiro"
    />

    <!-- Filtros numa linha só: valem para tudo abaixo. -->
    <FilterBar>
      <Select v-model="branchFilter">
        <SelectTrigger
          aria-label="Filial"
          class="w-52 rounded-full bg-card"
        >
          <SelectValue placeholder="Todas as filiais" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem :value="ALL">
            Todas as filiais
          </SelectItem>
          <SelectItem
            v-for="branch in schedule?.branches ?? []"
            :key="branch"
            :value="branch"
          >
            {{ branch }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Select v-model="accountFilter">
        <SelectTrigger
          aria-label="Conta"
          class="w-60 rounded-full bg-card"
        >
          <SelectValue placeholder="Todas as contas" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem :value="ALL">
            Todas as contas
          </SelectItem>
          <SelectItem
            v-for="account in schedule?.accounts ?? []"
            :key="account"
            :value="account"
          >
            {{ account }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Badge
        v-if="isFinanceDemo"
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
          :disabled="!schedule"
          :title="`Baixa a agenda da janela escolhida (${windowLabels[store.window].toLowerCase()})`"
          @click="exportCsv"
        >
          <PhDownloadSimple aria-hidden="true" />
          Exportar CSV
        </Button>
        <Button
          data-test="export-pdf"
          variant="outline"
          :disabled="!schedule || exporting"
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
      v-if="!schedule && store.status === 'loading'"
      role="status"
      class="space-y-6"
    >
      <span class="sr-only">Carregando a agenda de pagamentos…</span>
      <Skeleton class="h-40 rounded-2xl" />
      <div class="grid gap-6 lg:grid-cols-3">
        <Skeleton class="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton class="h-80 rounded-2xl" />
      </div>
    </div>

    <template v-else-if="schedule && summary">
      <!-- Status crítico: ícone + texto, nunca só cor. -->
      <Alert
        v-if="summary.overdue.count > 0"
        data-test="overdue-alert"
        variant="destructive"
        class="mb-6 animate-in duration-500 ease-soft fade-in slide-in-from-top-1"
      >
        <PhWarningCircle aria-hidden="true" />
        <AlertTitle>
          {{ formatInteger(summary.overdue.count) }} {{ summary.overdue.count === 1 ? 'parcela vencida' : 'parcelas vencidas' }},
          {{ formatCurrency(summary.overdue.amount) }} em atraso
        </AlertTitle>
        <AlertDescription>
          <Button
            variant="outline"
            class="mt-2"
            @click="showOverdue"
          >
            Ver vencidas
          </Button>
        </AlertDescription>
      </Alert>

      <section
        aria-label="Resumo da agenda"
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

      <div class="mt-6 grid gap-6 lg:grid-cols-3">
        <ChartCard
          class="lg:col-span-2"
          title="A pagar por semana"
          description="Parcelas a vencer, da semana atual em diante. As vencidas estão no aviso acima."
        >
          <ColumnChart
            :data="weeklyColumns(schedule)"
            :format-axis="(value: number) => formatCurrency(value, { compact: true })"
            label="Gráfico de colunas do valor a pagar por semana. Os valores estão em Ver como tabela."
          />
          <template #table>
            <table class="w-full text-sm">
              <thead class="text-left text-muted-foreground">
                <tr class="border-b">
                  <th class="py-2 font-medium">
                    Semana
                  </th>
                  <th class="py-2 text-right font-medium">
                    Parcelas
                  </th>
                  <th class="py-2 text-right font-medium">
                    Valor
                  </th>
                </tr>
              </thead>
              <tbody class="tabular-nums">
                <tr
                  v-for="column in weeklyColumns(schedule)"
                  :key="column.subtitle"
                  class="border-b last:border-0"
                >
                  <td class="py-1.5">
                    {{ column.subtitle }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ column.detail ?? '—' }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatCurrency(column.value) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </template>
        </ChartCard>

        <ChartCard
          title="Em aberto por conta"
          description="Fatia de cada conta no total em aberto."
        >
          <SegmentedBar
            :parts="accountParts(schedule)"
            label="Total em aberto por conta"
          />
          <template #table>
            <table class="w-full text-sm">
              <thead class="text-left text-muted-foreground">
                <tr class="border-b">
                  <th class="py-2 font-medium">
                    Conta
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
                  v-for="row in schedule.byAccount"
                  :key="row.label"
                  class="border-b last:border-0"
                >
                  <td class="py-1.5">
                    {{ row.label }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatCurrency(row.amount) }}
                  </td>
                  <td class="py-1.5 text-right">
                    {{ formatPercent(row.share) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </template>
        </ChartCard>
      </div>

      <ChartCard
        class="mt-6"
        title="Maiores fornecedores"
        description="Total em aberto com cada fornecedor."
      >
        <RankedBars
          :rows="supplierRows(schedule)"
          label="Total em aberto por fornecedor"
        />
        <template #table>
          <table class="w-full text-sm">
            <thead class="text-left text-muted-foreground">
              <tr class="border-b">
                <th class="py-2 font-medium">
                  Fornecedor
                </th>
                <th class="py-2 text-right font-medium">
                  Parcelas
                </th>
                <th class="py-2 text-right font-medium">
                  Valor
                </th>
              </tr>
            </thead>
            <tbody class="tabular-nums">
              <tr
                v-for="row in schedule.bySupplier"
                :key="row.label"
                class="border-b last:border-0"
              >
                <td class="py-1.5">
                  {{ row.label }}
                </td>
                <td class="py-1.5 text-right">
                  {{ formatInteger(row.count) }}
                </td>
                <td class="py-1.5 text-right">
                  {{ formatCurrency(row.amount) }}
                </td>
              </tr>
            </tbody>
          </table>
        </template>
      </ChartCard>

      <section
        ref="agendaSection"
        data-test="agenda"
        aria-labelledby="agenda-title"
        class="mt-6 scroll-mt-36 md:scroll-mt-24 rounded-2xl border bg-card p-5 md:p-6"
      >
        <header class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="agenda-title"
              class="text-lg"
            >
              Agenda
            </h2>
            <p class="mt-0.5 text-sm text-muted-foreground">
              {{ windowLabels[store.window] }}, por data de vencimento.
            </p>
          </div>
          <ToggleGroup
            v-model="dueWindow"
            type="single"
            variant="outline"
            aria-label="Janela de vencimento"
          >
            <ToggleGroupItem
              v-for="option in WINDOWS"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </ToggleGroupItem>
          </ToggleGroup>
        </header>

        <p
          v-if="schedule.agenda.length === 0"
          class="mt-6 rounded-xl bg-muted/50 p-6 text-center text-sm text-muted-foreground"
        >
          Nenhuma parcela em "{{ windowLabels[store.window].toLowerCase() }}" com esses filtros.
        </p>

        <div
          v-else
          class="mt-5 space-y-5"
        >
          <section
            v-for="day in schedule.agenda"
            :key="day.date"
            data-test="agenda-day"
          >
            <header class="flex items-baseline justify-between gap-3 border-b pb-2">
              <h3 class="font-heading text-base">
                {{ capitalize(formatLongDate(day.date)) }}
              </h3>
              <span class="text-sm text-muted-foreground tabular-nums">{{ formatCurrency(day.total) }}</span>
            </header>
            <ul class="divide-y">
              <li
                v-for="payable in day.items"
                :key="payable.id"
                class="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"
              >
                <div class="min-w-0 flex-1">
                  <p class="truncate font-medium">
                    {{ payable.supplier }}
                  </p>
                  <p class="text-sm text-muted-foreground">
                    {{ payable.account }}, {{ installmentLabel(payable) }}, {{ payable.branch }}
                    <template v-if="payable.note">
                      <br>{{ payable.note }}
                    </template>
                  </p>
                </div>
                <Badge
                  v-if="dueLabel(payable, schedule.today)"
                  :variant="payable.dueDate < schedule.today ? 'destructive' : 'outline'"
                  class="gap-1"
                  :class="payable.dueDate === schedule.today && 'border-transparent bg-warning text-warning-foreground'"
                >
                  <component
                    :is="payable.dueDate < schedule.today ? PhWarningCircle : PhClock"
                    aria-hidden="true"
                  />
                  {{ dueLabel(payable, schedule.today) }}
                </Badge>
                <span class="w-28 text-right font-medium tabular-nums">{{ formatCurrency(payable.amount) }}</span>
              </li>
            </ul>
          </section>
        </div>
      </section>
    </template>
  </div>
</template>

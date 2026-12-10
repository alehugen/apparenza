<script setup lang="ts">
import { PhClock, PhWarningCircle } from '@phosphor-icons/vue'
import { computed, nextTick, onMounted, ref } from 'vue'
import { downloadCsv, toCsv } from '@/shared/lib/csv'
import { capitalize, formatCurrency, formatInteger, formatLongDate } from '@/shared/lib/format'
import { exportReportPdf } from '@/shared/lib/pdf'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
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
import { PageTabs } from '@/shared/ui/page-tabs'
import { RankedBars } from '@/shared/ui/ranked-bars'
import { SegmentedBar } from '@/shared/ui/segmented-bar'
import { StatSummary } from '@/shared/ui/stat-summary'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { isFinanceDemo, usePayablesStore } from '../..'
import type { DueWindow } from '../../domain/paymentSchedule'
import { financeTabs } from '../financeTabs'
import {
  accountParts,
  accountTable,
  dueLabel,
  installmentLabel,
  payablesCsv,
  payablesCsvFilename,
  payablesIndicators,
  payablesReport,
  payablesReportFilename,
  supplierRows,
  supplierTable,
  weeklyColumns,
  weeklyTable,
  windowLabels,
} from '../payablesView'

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

const formatAxisCurrency = (value: number) => formatCurrency(value, { compact: true })

function exportCsv() {
  if (!schedule.value) return
  downloadCsv(payablesCsvFilename(schedule.value.today), toCsv(payablesCsv(schedule.value)))
}

function exportPdf() {
  if (!schedule.value) return
  return exportReportPdf(payablesReport(schedule.value, { demo: isFinanceDemo }), payablesReportFilename(schedule.value.today))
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

    <FilterBar>
      <FilterSelect
        v-model="store.branch"
        :options="schedule?.branches ?? []"
        all-label="Todas as filiais"
        label="Filial"
      />
      <FilterSelect
        v-model="store.account"
        :options="schedule?.accounts ?? []"
        all-label="Todas as contas"
        label="Conta"
      />
      <DemoBadge v-if="isFinanceDemo" />
      <div class="ml-auto flex gap-2">
        <ExportButton
          data-test="export"
          format="csv"
          :disabled="!schedule"
          :title="`Baixa a agenda da janela escolhida (${windowLabels[store.window].toLowerCase()})`"
          :action="exportCsv"
        />
        <ExportButton
          data-test="export-pdf"
          format="pdf"
          :disabled="!schedule"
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
      v-if="!schedule && store.status === 'loading'"
      label="Carregando a agenda de pagamentos…"
    />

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

      <StatSummary
        label="Resumo da agenda"
        :indicators="payablesIndicators(schedule)"
      />

      <div class="mt-6 grid gap-6 lg:grid-cols-3">
        <ChartCard
          class="lg:col-span-2"
          title="A pagar por semana"
          description="Parcelas a vencer, da semana atual em diante. As vencidas estão no aviso acima."
        >
          <ColumnChart
            :data="weeklyColumns(schedule)"
            :format-axis="formatAxisCurrency"
            label="Gráfico de colunas do valor a pagar por semana. Os valores estão em Ver como tabela."
          />
          <template #table>
            <DataTable v-bind="weeklyTable(schedule)" />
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
            <DataTable v-bind="accountTable(schedule)" />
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
          <DataTable v-bind="supplierTable(schedule)" />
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

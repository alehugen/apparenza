<script setup lang="ts">
import { PhArrowClockwise, PhFlask, PhWarningCircle } from '@phosphor-icons/vue'
import { computed, onMounted } from 'vue'
import { change } from '../../domain/financeSummary'
import { previousPeriod, type Period } from '@/shared/domain/period'
import { formatCurrency, formatInteger, formatLongDate, formatMultiplier, formatPercent } from '@/shared/lib/format'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ChartCard } from '@/shared/ui/chart-card'
import { ColumnChart, dayLabel, dayTicks } from '@/shared/ui/column-chart'
import { PageHeader } from '@/shared/ui/page-header'
import { RankedBars } from '@/shared/ui/ranked-bars'
import { SegmentedBar } from '@/shared/ui/segmented-bar'
import { Skeleton } from '@/shared/ui/skeleton'
import { StatTile } from '@/shared/ui/stat-tile'
import { isFinanceDemo, useFinanceStore } from '../..'
import { PeriodPicker } from '@/shared/ui/period-picker'
import { compositionLabels } from '../compositionLabels'

const store = useFinanceStore()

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
const hasSales = computed(() => (summary.value?.items ?? 0) > 0)

const deltas = computed(() => {
  const now = summary.value
  const before = previous.value
  return {
    revenue: now ? change(now.revenue, before?.revenue ?? null) : null,
    markup: now?.markup && before?.markup ? change(now.markup, before.markup) : null,
    netMargin: now ? change(now.netMargin, before?.netMargin ?? null) : null,
    cost: now ? change(now.cost, before?.cost ?? null) : null,
    ticket: now?.averageTicket && before?.averageTicket ? change(now.averageTicket, before.averageTicket) : null,
  }
})

const compositionParts = computed(() =>
  (overview.value?.composition ?? []).map((part) => ({
    key: part.key,
    share: part.share,
    amount: formatCurrency(part.value, { compact: true }),
    ...compositionLabels[part.key],
  })),
)

const dailyColumns = computed(() =>
  (overview.value?.daily ?? []).map((day) => ({
    tick: dayLabel(day.date),
    value: day.revenue,
    title: day.sales > 0 ? formatCurrency(day.revenue) : 'Sem vendas',
    subtitle: formatLongDate(day.date),
    detail: day.sales > 0 ? `${formatInteger(day.sales)} vendas` : undefined,
  })),
)
const formatAxisCurrency = (value: number) => formatCurrency(value, { compact: true })

const channelRows = computed(() =>
  (overview.value?.channels ?? []).map((channel) => ({
    label: channel.channel,
    value: channel.revenue,
    display: formatPercent(channel.share, channel.share < 0.01 ? 2 : 1),
    detail: `${formatCurrency(channel.revenue)} em ${formatInteger(channel.sales)} vendas`,
  })),
)
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <PageHeader
      title="Financeiro"
      description="Faturamento, custos e markup do mês."
    />

    <!-- Filtros numa linha só, acima de tudo o que eles afetam. -->
    <div class="mb-6 flex flex-wrap items-center gap-3">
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
          Ainda não há vendas em {{ monthName(overview.period) }}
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
              hero
              label="Faturamento"
              :value="formatCurrency(summary.revenue)"
              :caption="`${formatInteger(summary.sales)} vendas e ${formatInteger(summary.items)} itens (${formatInteger(summary.formulas)} fórmulas)`"
              :change="deltas.revenue"
              :compared-to="comparedTo"
            />
          </div>
          <div class="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
            <StatTile
              label="Markup"
              :value="summary.markup ? formatMultiplier(summary.markup) : '—'"
              caption="Venda ÷ custo de matéria-prima"
              :change="deltas.markup"
              :compared-to="comparedTo"
            />
            <StatTile
              label="Margem líquida"
              :value="formatCurrency(summary.netMargin, { compact: true })"
              :caption="summary.netMarginRate !== null ? `${formatPercent(summary.netMarginRate)} do faturamento` : undefined"
              :change="deltas.netMargin"
              :compared-to="comparedTo"
            />
            <StatTile
              label="Custo de matéria-prima"
              :value="formatCurrency(summary.cost, { compact: true })"
              :caption="`${formatPercent(summary.cost / summary.revenue)} do faturamento`"
              :change="deltas.cost"
              :compared-to="comparedTo"
              :higher-is-better="false"
            />
            <StatTile
              label="Ticket médio"
              :value="summary.averageTicket !== null ? formatCurrency(summary.averageTicket) : '—'"
              caption="Faturamento ÷ vendas"
              :change="deltas.ticket"
              :compared-to="comparedTo"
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
              :data="dailyColumns"
              :ticks="dayTicks(dailyColumns.length)"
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
              :parts="compositionParts"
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
            :rows="channelRows"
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

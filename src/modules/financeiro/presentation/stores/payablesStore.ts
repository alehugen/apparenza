import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toDateKey } from '@/shared/domain/date'
import { useResource } from '@/shared/composables/useResource'
import { buildPaymentSchedule, getOpenPayables } from '../../application/paymentSchedule'
import type { PayablesRepository } from '../../domain/payablesRepository'
import type { DueWindow } from '../../domain/paymentSchedule'

export function createPayablesStore(repo: PayablesRepository, { today = () => new Date() } = {}) {
  return defineStore('payables', () => {
    const { data: payables, status, error, load } = useResource(
      () => getOpenPayables(repo),
      'Não foi possível carregar a agenda de pagamentos. Tente de novo em instantes.',
    )
    // Filtros aplicados sobre o que já foi carregado: trocar não busca de novo.
    const window = ref<DueWindow>('next30')
    const branch = ref<string | null>(null)
    const account = ref<string | null>(null)

    const schedule = computed(() =>
      payables.value
        ? buildPaymentSchedule(payables.value, toDateKey(today()), {
            window: window.value,
            branch: branch.value,
            account: account.value,
          })
        : null,
    )

    return { status, error, window, branch, account, schedule, load }
  })
}

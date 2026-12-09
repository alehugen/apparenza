import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import { toDateKey } from '@/shared/domain/date'
import { buildPaymentSchedule, getOpenPayables } from '../../application/paymentSchedule'
import type { Payable } from '../../domain/payable'
import type { PayablesRepository } from '../../domain/payablesRepository'
import type { DueWindow } from '../../domain/paymentSchedule'

const ERROR_MESSAGE = 'Não foi possível carregar a agenda de pagamentos. Tente de novo em instantes.'

export function createPayablesStore(repo: PayablesRepository, { today = () => new Date() } = {}) {
  return defineStore('payables', () => {
    const payables = shallowRef<Payable[] | null>(null)
    const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
    const error = ref<string | null>(null)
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

    async function load() {
      status.value = 'loading'
      error.value = null
      const result = await getOpenPayables(repo).catch(() => null)
      if (result?.ok) {
        payables.value = result.value
        status.value = 'ready'
      } else {
        status.value = 'error'
        error.value = ERROR_MESSAGE
      }
    }

    return { status, error, window, branch, account, schedule, load }
  })
}

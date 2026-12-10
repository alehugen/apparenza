import { computed, ref, shallowRef } from 'vue'
import { comparePeriods, nextPeriod, periodOf, previousPeriod, type Period } from '@/shared/domain/period'
import type { Result } from '@/shared/domain/result'

export type ResourceStatus = 'idle' | 'loading' | 'ready' | 'error'

/**
 * Dado carregado de uma fonte, para as stores dos módulos: status, mensagem de erro, recarga
 * sem apagar o que já está na tela, e descarte de respostas de pedidos que já foram substituídos.
 */
export function useResource<T, A extends unknown[]>(
  fetch: (...args: A) => Promise<Result<T, unknown>>,
  errorMessage: string,
) {
  const data = shallowRef<T | null>(null)
  const status = ref<ResourceStatus>('idle')
  const error = ref<string | null>(null)
  let request = 0

  /** Recarregando com dado na tela: ele fica, esmaecido, em vez de virar skeleton. */
  const refreshing = computed(() => status.value === 'loading' && data.value !== null)

  async function load(...args: A) {
    const current = ++request
    status.value = 'loading'
    error.value = null
    const result = await fetch(...args).catch(() => null)
    // Outro pedido começou enquanto este carregava: a resposta já não vale.
    if (current !== request) return
    if (result?.ok) {
      data.value = result.value
      status.value = 'ready'
    } else {
      status.value = 'error'
      error.value = errorMessage
    }
  }

  return { data, status, error, refreshing, load }
}

/** `useResource` de um mês de referência, com navegação que não passa do mês atual. */
export function usePeriodResource<T>(
  fetch: (period: Period) => Promise<Result<T, unknown>>,
  { today = () => new Date(), errorMessage }: { today?: () => Date; errorMessage: string },
) {
  const period = ref<Period>(periodOf(today()))
  const resource = useResource(fetch, errorMessage)
  const canGoNext = computed(() => comparePeriods(period.value, periodOf(today())) < 0)

  function load(target: Period = period.value) {
    period.value = target
    return resource.load(target)
  }
  const goToPrevious = () => load(previousPeriod(period.value))
  const goToNext = () => (canGoNext.value ? load(nextPeriod(period.value)) : Promise.resolve())

  return { ...resource, period, canGoNext, load, goToPrevious, goToNext }
}

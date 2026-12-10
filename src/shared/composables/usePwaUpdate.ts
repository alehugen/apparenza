import { useRegisterSW } from 'virtual:pwa-register/vue'
import { getCurrentScope, onScopeDispose, ref } from 'vue'

const HOUR = 60 * 60 * 1000
/** Tempo para o service worker novo ativar antes do recarregamento de garantia. */
const RELOAD_FALLBACK = 3000

/**
 * Aviso de versão nova. Nunca recarrega sozinho: só atualiza quando o usuário pede;
 * se ele ignorar, a versão nova entra na próxima abertura do app.
 */
export function usePwaUpdate({ reload = () => window.location.reload() } = {}) {
  const updating = ref(false)
  let disposed = false
  let interval: ReturnType<typeof setInterval> | undefined
  let fallback: ReturnType<typeof setTimeout> | undefined
  let checkForUpdate = () => {}

  const onVisible = () => {
    if (document.visibilityState === 'visible') checkForUpdate()
  }
  const onControllerChange = () => {
    clearTimeout(fallback)
    reload()
  }

  const { needRefresh, updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // O registro é assíncrono: se o componente já saiu, não agenda nada.
      if (!registration || disposed) return
      checkForUpdate = () => {
        if (navigator.onLine) registration.update().catch(() => {})
      }
      interval = setInterval(checkForUpdate, HOUR)
      document.addEventListener('visibilitychange', onVisible)
    },
  })

  async function update() {
    updating.value = true
    // O plugin só recarrega se esta página já era controlada pelo service worker antigo.
    // Na primeira sessão depois de instalar, ou após uma recarga forçada, ela não é: sem
    // controllerchange, nada aconteceria. Por isso recarregamos aqui, com um prazo de garantia.
    navigator.serviceWorker?.addEventListener('controllerchange', onControllerChange, { once: true })
    await updateServiceWorker()
    if (!disposed) fallback = setTimeout(reload, RELOAD_FALLBACK)
  }

  if (getCurrentScope()) {
    onScopeDispose(() => {
      disposed = true
      clearInterval(interval)
      clearTimeout(fallback)
      document.removeEventListener('visibilitychange', onVisible)
      navigator.serviceWorker?.removeEventListener('controllerchange', onControllerChange)
    })
  }

  return {
    needRefresh,
    updating,
    update,
    dismiss: () => {
      needRefresh.value = false
    },
  }
}

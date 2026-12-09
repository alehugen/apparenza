import { useRegisterSW } from 'virtual:pwa-register/vue'

const HOUR = 60 * 60 * 1000

/**
 * Aviso de versão nova. Nunca recarrega sozinho: só atualiza quando o usuário pede;
 * se ele ignorar, a versão nova entra na próxima abertura do app.
 */
export function usePwaUpdate() {
  const { needRefresh, updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      const check = () => {
        if (navigator.onLine) registration.update().catch(() => {})
      }
      setInterval(check, HOUR)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check()
      })
    },
  })

  return {
    needRefresh,
    update: () => updateServiceWorker(),
    dismiss: () => {
      needRefresh.value = false
    },
  }
}

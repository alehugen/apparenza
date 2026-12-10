import { computed, readonly, ref, shallowRef } from 'vue'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const deferredPrompt = shallowRef<BeforeInstallPromptEvent | null>(null)
const installed = ref(false)
let started = false

function start() {
  started = true
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  installed.value = window.matchMedia('(display-mode: standalone)').matches || iosStandalone

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt.value = event as BeforeInstallPromptEvent
  })
  window.addEventListener('appinstalled', () => {
    installed.value = true
    deferredPrompt.value = null
  })
}

/** Instalação da PWA. Chame cedo (main.ts) para não perder o `beforeinstallprompt`. */
export function usePwaInstall() {
  if (!started) start()

  const canInstall = computed(() => deferredPrompt.value !== null && !installed.value)
  // iOS não dispara beforeinstallprompt: a instalação é pelo menu Compartilhar.
  const isIos = computed(() => /iphone|ipad|ipod/i.test(navigator.userAgent) && !installed.value)

  async function install() {
    const prompt = deferredPrompt.value
    if (!prompt) return
    // O convite só pode ser usado uma vez: um segundo toque não chama o navegador de novo.
    deferredPrompt.value = null
    await prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') installed.value = true
  }

  return { canInstall, isInstalled: readonly(installed), isIos, install }
}

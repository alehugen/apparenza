function installPromptEvent(outcome: 'accepted' | 'dismissed') {
  const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: string }>
  }
  event.prompt = vi.fn(async () => {})
  event.userChoice = Promise.resolve({ outcome })
  return event
}

async function load({ standalone = false, userAgent = 'Mozilla/5.0 (Windows NT 10.0)' } = {}) {
  vi.resetModules()
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: standalone, addEventListener: vi.fn() })))
  Object.defineProperty(navigator, 'userAgent', { configurable: true, get: () => userAgent })
  const { usePwaInstall } = await import('./usePwaInstall')
  return usePwaInstall()
}

describe('usePwaInstall', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('só oferece instalar depois do evento do navegador', async () => {
    const pwa = await load()
    expect(pwa.canInstall.value).toBe(false)

    const event = installPromptEvent('accepted')
    window.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    expect(pwa.canInstall.value).toBe(true)
  })

  it('install abre o convite do navegador e marca como instalado quando aceito', async () => {
    const pwa = await load()
    const event = installPromptEvent('accepted')
    window.dispatchEvent(event)

    await pwa.install()

    expect(event.prompt).toHaveBeenCalled()
    expect(pwa.isInstalled.value).toBe(true)
    expect(pwa.canInstall.value).toBe(false)
  })

  it('reconhece quando já está rodando instalado', async () => {
    const pwa = await load({ standalone: true })

    expect(pwa.isInstalled.value).toBe(true)
    expect(pwa.isIos.value).toBe(false)
  })

  it('identifica iOS, que não tem o evento de instalação', async () => {
    const pwa = await load({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' })

    expect(pwa.isIos.value).toBe(true)
  })

  it('um segundo toque enquanto o convite está aberto não chama o navegador de novo', async () => {
    const pwa = await load()
    const event = installPromptEvent('dismissed')
    window.dispatchEvent(event)

    await Promise.all([pwa.install(), pwa.install()])

    expect(event.prompt).toHaveBeenCalledTimes(1)
  })
})

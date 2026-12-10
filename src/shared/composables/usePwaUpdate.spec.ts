import { effectScope, ref } from 'vue'

const needRefresh = ref(false)
const updateServiceWorker = vi.fn(async () => {})
let options: { onRegisteredSW?: (url: string, registration: ServiceWorkerRegistration | undefined) => void } = {}

vi.mock('virtual:pwa-register/vue', () => ({
  useRegisterSW: (opts: typeof options) => {
    options = opts
    return { needRefresh, offlineReady: ref(false), updateServiceWorker }
  },
}))

const { usePwaUpdate } = await import('./usePwaUpdate')

// navigator.serviceWorker falso, para disparar o controllerchange.
const serviceWorker = new EventTarget()
Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: serviceWorker })

describe('usePwaUpdate', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    needRefresh.value = false
    updateServiceWorker.mockClear()
  })

  afterEach(() => vi.useRealTimers())

  it('expõe quando há versão nova e atualiza só quando o usuário pede', async () => {
    const pwa = usePwaUpdate()
    expect(pwa.needRefresh.value).toBe(false)

    needRefresh.value = true
    expect(pwa.needRefresh.value).toBe(true)
    expect(updateServiceWorker).not.toHaveBeenCalled()

    await pwa.update()
    expect(updateServiceWorker).toHaveBeenCalledTimes(1)
  })

  it('dispensar esconde o aviso sem atualizar', () => {
    const pwa = usePwaUpdate()
    needRefresh.value = true

    pwa.dismiss()

    expect(pwa.needRefresh.value).toBe(false)
    expect(updateServiceWorker).not.toHaveBeenCalled()
  })

  it('procura versão nova a cada hora e quando o app volta ao primeiro plano', () => {
    usePwaUpdate()
    const registration = { update: vi.fn(async () => {}) } as unknown as ServiceWorkerRegistration
    options.onRegisteredSW?.('/sw.js', registration)

    vi.advanceTimersByTime(60 * 60 * 1000)
    expect(registration.update).toHaveBeenCalledTimes(1)

    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(registration.update).toHaveBeenCalledTimes(2)
  })

  it('recarrega assim que a versão nova assume a página', async () => {
    const reload = vi.fn()
    const pwa = usePwaUpdate({ reload })

    await pwa.update()
    serviceWorker.dispatchEvent(new Event('controllerchange'))

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('recarrega mesmo sem controllerchange (página que o service worker antigo não controlava)', async () => {
    const reload = vi.fn()
    const pwa = usePwaUpdate({ reload })

    await pwa.update()
    expect(reload).not.toHaveBeenCalled()
    expect(pwa.updating.value).toBe(true)

    vi.advanceTimersByTime(3000)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('não recarrega duas vezes quando o controllerchange chega antes do prazo', async () => {
    const reload = vi.fn()
    const pwa = usePwaUpdate({ reload })

    await pwa.update()
    serviceWorker.dispatchEvent(new Event('controllerchange'))
    vi.advanceTimersByTime(3000)

    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('limpa intervalo, listeners e prazo quando o componente sai', async () => {
    const reload = vi.fn()
    const registration = { update: vi.fn(async () => {}) } as unknown as ServiceWorkerRegistration
    const scope = effectScope()
    const pwa = scope.run(() => usePwaUpdate({ reload }))!
    options.onRegisteredSW?.('/sw.js', registration)
    await pwa.update()

    scope.stop()
    vi.advanceTimersByTime(2 * 60 * 60 * 1000)
    document.dispatchEvent(new Event('visibilitychange'))
    serviceWorker.dispatchEvent(new Event('controllerchange'))

    expect(registration.update).not.toHaveBeenCalled()
    expect(reload).not.toHaveBeenCalled()
  })

  it('não agenda nada se o registro do service worker chegar depois que o componente saiu', () => {
    const registration = { update: vi.fn(async () => {}) } as unknown as ServiceWorkerRegistration
    const scope = effectScope()
    scope.run(() => usePwaUpdate())
    scope.stop()

    options.onRegisteredSW?.('/sw.js', registration)
    vi.advanceTimersByTime(2 * 60 * 60 * 1000)

    expect(registration.update).not.toHaveBeenCalled()
  })
})

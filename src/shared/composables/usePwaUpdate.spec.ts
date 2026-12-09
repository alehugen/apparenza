import { ref } from 'vue'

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
})

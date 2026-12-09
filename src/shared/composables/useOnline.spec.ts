import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { useOnline } from './useOnline'

function setNavigatorOnline(value: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => value })
}

describe('useOnline', () => {
  afterEach(() => setNavigatorOnline(true))

  it('começa com o estado do navegador e acompanha as mudanças', () => {
    setNavigatorOnline(false)
    const online = useOnline()
    expect(online.value).toBe(false)

    setNavigatorOnline(true)
    window.dispatchEvent(new Event('online'))
    expect(online.value).toBe(true)

    window.dispatchEvent(new Event('offline'))
    expect(online.value).toBe(false)
  })

  it('compartilha o mesmo estado', () => {
    expect(useOnline()).toBe(useOnline())
  })

  it('continua acompanhando a conexão depois que o primeiro componente que o usou é desmontado', async () => {
    vi.resetModules()
    const { useOnline } = await import('./useOnline')
    setNavigatorOnline(true)
    const First = defineComponent({ setup: () => ({ online: useOnline() }), render: () => null })
    mount(First).unmount()

    setNavigatorOnline(false)
    window.dispatchEvent(new Event('offline'))

    expect(useOnline().value).toBe(false)
  })
})

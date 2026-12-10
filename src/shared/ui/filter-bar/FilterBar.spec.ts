import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import FilterBar from './FilterBar.vue'

type Callback = (entries: { isIntersecting: boolean }[]) => void

/** IntersectionObserver falso: guarda o callback e conta quantos estão conectados. */
function stubObserver() {
  const state = { callback: (() => {}) as Callback, connected: 0, options: undefined as IntersectionObserverInit | undefined }
  class FakeObserver {
    constructor(callback: Callback, options?: IntersectionObserverInit) {
      state.callback = callback
      state.options = options
    }
    observe() {
      state.connected++
    }
    disconnect() {
      state.connected--
    }
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver)
  return state
}

describe('FilterBar', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('mostra os filtros e marca quando gruda no topo', async () => {
    const observer = stubObserver()
    const wrapper = mount(FilterBar, { slots: { default: '<button>Filtro</button>' } })
    const bar = () => wrapper.get('[data-test="filter-bar"]')
    await nextTick()

    expect(bar().text()).toBe('Filtro')
    expect(bar().attributes('data-stuck')).toBe('false')

    observer.callback([{ isIntersecting: false }])
    await nextTick()
    expect(bar().attributes('data-stuck')).toBe('true')

    observer.callback([{ isIntersecting: true }])
    await nextTick()
    expect(bar().attributes('data-stuck')).toBe('false')
  })

  it('desconecta o observador quando a página sai', async () => {
    const observer = stubObserver()
    const wrapper = mount(FilterBar)
    await nextTick()
    expect(observer.connected).toBe(1)

    wrapper.unmount()

    expect(observer.connected).toBe(0)
  })

  it('funciona sem IntersectionObserver (só não marca)', () => {
    vi.stubGlobal('IntersectionObserver', undefined)

    expect(() => mount(FilterBar)).not.toThrow()
  })
})

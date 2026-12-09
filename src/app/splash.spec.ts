import { hideSplash } from './splash'

describe('hideSplash', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = '<div id="splash"></div><div id="app"></div>'
  })

  afterEach(() => vi.useRealTimers())

  it('esmaece a tela de carregamento e depois a remove', () => {
    hideSplash()
    expect(document.getElementById('splash')?.classList.contains('is-leaving')).toBe(true)

    vi.advanceTimersByTime(1000)
    expect(document.getElementById('splash')).toBeNull()
  })

  it('remove assim que a transição termina', () => {
    hideSplash()

    document.getElementById('splash')!.dispatchEvent(new Event('transitionend'))

    expect(document.getElementById('splash')).toBeNull()
  })

  it('não falha sem a tela de carregamento', () => {
    document.body.innerHTML = '<div id="app"></div>'

    expect(() => hideSplash()).not.toThrow()
  })
})

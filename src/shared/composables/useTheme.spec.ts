import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'

type Listener = (event: { matches: boolean }) => void

function mockSystemScheme(initialDark: boolean) {
  const listeners: Listener[] = []
  const query = {
    matches: initialDark,
    addEventListener: (_: string, listener: Listener) => listeners.push(listener),
    removeEventListener: vi.fn(),
  }
  vi.stubGlobal('matchMedia', vi.fn(() => query))
  return {
    change(dark: boolean) {
      query.matches = dark
      listeners.forEach((listener) => listener({ matches: dark }))
    },
  }
}

async function loadUseTheme() {
  vi.resetModules()
  const module = await import('./useTheme')
  return module.useTheme
}

const html = document.documentElement

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    html.removeAttribute('data-theme')
    html.className = ''
    document.head.innerHTML = '<meta name="theme-color" content="">'
    mockSystemScheme(false)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('usa o tema do sistema quando não há escolha salva', async () => {
    mockSystemScheme(true)
    const { theme, resolvedTheme } = (await loadUseTheme())()

    expect(theme.value).toBe('system')
    expect(resolvedTheme.value).toBe('dark')
    expect(html.dataset.theme).toBe('dark')
    expect(html.classList.contains('dark')).toBe(true)
  })

  it('lista os temas disponíveis', async () => {
    const { themes } = (await loadUseTheme())()

    expect(themes.map((t) => t.id)).toEqual(['light', 'dark'])
  })

  it('troca o tema, aplica no html e persiste a escolha', async () => {
    const { setTheme, theme, resolvedTheme } = (await loadUseTheme())()

    setTheme('dark')
    await nextTick()

    expect(theme.value).toBe('dark')
    expect(resolvedTheme.value).toBe('dark')
    expect(html.dataset.theme).toBe('dark')
    expect(html.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('apparenza:theme')).toBe('dark')

    setTheme('light')
    await nextTick()

    expect(html.dataset.theme).toBe('light')
    expect(html.classList.contains('dark')).toBe(false)
  })

  it('restaura a escolha salva', async () => {
    localStorage.setItem('apparenza:theme', 'dark')
    const { theme } = (await loadUseTheme())()

    expect(theme.value).toBe('dark')
    expect(html.dataset.theme).toBe('dark')
  })

  it('ignora escolha salva inválida', async () => {
    localStorage.setItem('apparenza:theme', 'neon')
    const { theme } = (await loadUseTheme())()

    expect(theme.value).toBe('system')
  })

  it('ignora tema desconhecido em setTheme', async () => {
    const { setTheme, theme } = (await loadUseTheme())()

    setTheme('neon')

    expect(theme.value).toBe('system')
    expect(localStorage.getItem('apparenza:theme')).toBeNull()
  })

  it('no modo system reage à mudança do sistema', async () => {
    const system = mockSystemScheme(false)
    const { resolvedTheme } = (await loadUseTheme())()
    expect(resolvedTheme.value).toBe('light')

    system.change(true)
    await nextTick()

    expect(resolvedTheme.value).toBe('dark')
    expect(html.classList.contains('dark')).toBe(true)
  })

  it('compartilha o estado entre chamadas', async () => {
    const useTheme = await loadUseTheme()
    const a = useTheme()
    const b = useTheme()

    a.setTheme('dark')

    expect(b.theme.value).toBe('dark')
  })

  it('atualiza a meta theme-color com o fundo do tema', async () => {
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      getPropertyValue: (name: string) => (name === '--background' ? ' #1a1214 ' : ''),
    } as CSSStyleDeclaration)
    const { setTheme } = (await loadUseTheme())()

    setTheme('dark')
    await nextTick()

    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#1a1214')
  })

  it('continua aplicando o tema depois que o primeiro componente que o usou é desmontado', async () => {
    const useTheme = await loadUseTheme()
    const First = defineComponent({ setup: () => useTheme(), render: () => null })
    mount(First).unmount()

    useTheme().setTheme('dark')
    await nextTick()

    expect(html.dataset.theme).toBe('dark')
  })

  it('usa a View Transition do navegador para trocar o tema suavemente', async () => {
    const startViewTransition = vi.fn((update: () => Promise<void>) => {
      void update()
    })
    Object.assign(document, { startViewTransition })
    const { setTheme } = (await loadUseTheme())()

    setTheme('dark')
    await nextTick()

    expect(startViewTransition).toHaveBeenCalledTimes(1)
    expect(html.dataset.theme).toBe('dark')
    Reflect.deleteProperty(document, 'startViewTransition')
  })
})

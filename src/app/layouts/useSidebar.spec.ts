async function load() {
  vi.resetModules()
  return (await import('./useSidebar')).useSidebar
}

describe('useSidebar', () => {
  beforeEach(() => localStorage.clear())

  it('começa aberto', async () => {
    const useSidebar = await load()

    expect(useSidebar().collapsed.value).toBe(false)
  })

  it('recolhe, abre e lembra a escolha', async () => {
    const useSidebar = await load()
    const { collapsed, toggle } = useSidebar()

    toggle()
    expect(collapsed.value).toBe(true)
    expect(localStorage.getItem('apparenza:sidebar-collapsed')).toBe('true')

    toggle()
    expect(collapsed.value).toBe(false)
  })

  it('restaura a escolha salva e compartilha o estado', async () => {
    localStorage.setItem('apparenza:sidebar-collapsed', 'true')
    const useSidebar = await load()

    expect(useSidebar().collapsed.value).toBe(true)
    useSidebar().toggle()
    expect(useSidebar().collapsed.value).toBe(false)
  })
})

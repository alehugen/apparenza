import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { useTheme } from '@/shared/composables/useTheme'
import ThemeSwitcher from './ThemeSwitcher.vue'

vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn() })))

describe('ThemeSwitcher', () => {
  beforeEach(() => {
    useTheme().setTheme('system')
  })

  it('mostra claro, escuro e sistema, marcando a escolha atual', () => {
    const wrapper = mount(ThemeSwitcher)
    const options = wrapper.findAll('[role="radio"]')

    expect(options.map((o) => o.attributes('aria-label'))).toEqual(['Claro', 'Escuro', 'Sistema'])
    expect(wrapper.get('[aria-label="Sistema"]').attributes('aria-checked')).toBe('true')
  })

  it('troca o tema ao escolher uma opção', async () => {
    const wrapper = mount(ThemeSwitcher)

    await wrapper.get('[aria-label="Escuro"]').trigger('click')
    await nextTick()

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('apparenza:theme')).toBe('dark')
    expect(wrapper.get('[aria-label="Escuro"]').attributes('aria-checked')).toBe('true')
  })
})

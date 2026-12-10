import { computed, effectScope, nextTick, readonly, ref, watch } from 'vue'
import { SYSTEM_THEME, THEME_STORAGE_KEY, themes } from './themes'

// Estado de módulo: todos os componentes que chamam useTheme() compartilham o mesmo valor.
const theme = ref(SYSTEM_THEME)
const systemDark = ref(false)
let started = false

const resolvedTheme = computed(() => {
  if (theme.value !== SYSTEM_THEME) return theme.value
  return systemDark.value ? 'dark' : 'light'
})

function isKnownTheme(id: string | null): id is string {
  return id === SYSTEM_THEME || themes.some((t) => t.id === id)
}

function applyTheme(id: string) {
  const definition = themes.find((t) => t.id === id) ?? themes[0]!
  const html = document.documentElement
  html.dataset.theme = definition.id
  html.classList.toggle('dark', definition.scheme === 'dark')

  const background = getComputedStyle(html).getPropertyValue('--background').trim()
  if (background) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background)
}

function start() {
  started = true
  const saved = localStorage.getItem(THEME_STORAGE_KEY)
  if (isKnownTheme(saved)) theme.value = saved

  const query = window.matchMedia('(prefers-color-scheme: dark)')
  systemDark.value = query.matches
  const onSchemeChange = (event: MediaQueryListEvent) => {
    systemDark.value = event.matches
  }
  query.addEventListener('change', onSchemeChange)

  // Escopo destacado: o watcher não pode morrer com o primeiro componente que chamou useTheme().
  const scope = effectScope(true)
  scope.run(() => watch(resolvedTheme, applyTheme, { immediate: true }))

  // No desenvolvimento, o HMR recarrega este módulo: desfaz o que a instância antiga registrou.
  import.meta.hot?.dispose(() => {
    scope.stop()
    query.removeEventListener('change', onSchemeChange)
  })
}

function setTheme(id: string) {
  if (!isKnownTheme(id)) return
  localStorage.setItem(THEME_STORAGE_KEY, id)

  const update = async () => {
    theme.value = id
    await nextTick()
  }
  // Transição suave entre os temas onde o navegador suporta (o CSS desliga com prefers-reduced-motion).
  if ('startViewTransition' in document) document.startViewTransition(update)
  else void update()
}

export function useTheme() {
  if (!started) start()
  return { theme: readonly(theme), resolvedTheme, themes, setTheme }
}

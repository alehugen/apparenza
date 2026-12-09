export type ThemeScheme = 'light' | 'dark'

export interface ThemeDefinition {
  id: string
  label: string
  scheme: ThemeScheme
}

/**
 * Temas registrados. Cada um tem um bloco de tokens em src/app/styles/themes.css.
 * O script anti-flash do index.html conhece só o tema `dark` como escuro: ao
 * registrar outro tema escuro, atualize-o também.
 */
export const themes: ThemeDefinition[] = [
  { id: 'light', label: 'Claro', scheme: 'light' },
  { id: 'dark', label: 'Escuro', scheme: 'dark' },
]

export const SYSTEM_THEME = 'system'
export const THEME_STORAGE_KEY = 'apparenza:theme'

import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import globals from 'globals'

const noFramework = [
  { group: ['vue', 'vue-router', 'pinia', '@vueuse/*'], message: 'domain e application são TypeScript puro.' },
  { group: ['@supabase/*'], message: 'Supabase só em infrastructure.' },
  { group: ['**/infrastructure/**', '**/presentation/**'], message: 'Regra de dependência: presentation -> application -> domain <- infrastructure.' },
]
const moduleBoundary = { group: ['@/modules/*/*'], message: 'Importe outro módulo só pelo index.ts dele (@/modules/<contexto>).' }

export default defineConfigWithVueTs(
  { ignores: ['dist', 'dev-dist', 'coverage', 'node_modules', 'src/shared/infrastructure/supabase/database.types.ts'] },
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  {
    languageOptions: { globals: { ...globals.browser } },
    // Props opcionais tipadas com TS já são `undefined` por padrão.
    rules: { 'vue/require-default-prop': 'off' },
  },
  {
    files: ['src/**/*.{ts,vue}'],
    ignores: ['src/**/infrastructure/**'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['@supabase/*'], message: 'Supabase só em infrastructure.' }, moduleBoundary],
      }],
    },
  },
  {
    files: ['src/**/infrastructure/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['**/presentation/**', 'vue', 'pinia'], message: 'infrastructure não depende de presentation nem do framework.' }, moduleBoundary],
      }],
    },
  },
  {
    files: ['src/**/domain/**/*.ts', 'src/**/application/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...noFramework, moduleBoundary] }],
    },
  },
  {
    files: ['src/modules/*/presentation/**/*.{ts,vue}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['@supabase/*'], message: 'Supabase só em infrastructure.' },
          { group: ['**/infrastructure/**'], message: 'presentation não importa infrastructure; use o index.ts do módulo.' },
          moduleBoundary,
        ],
      }],
    },
  },
  {
    files: ['src/shared/ui/**/*.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },
)

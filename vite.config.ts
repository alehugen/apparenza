import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false, // o registro é feito pelo usePwaUpdate
      // theme-color fica com o index.html e o useTheme, que acompanham o tema ativo.
      pwaAssets: { config: true, injectThemeColor: false },
      manifest: {
        name: 'Apparenza Hub',
        short_name: 'Apparenza',
        description: 'Hub interno da Apparenza Farmácia de Manipulação',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#fbf8f3',
        background_color: '#fbf8f3',
      },
      workbox: {
        // Sem webmanifest: o plugin já põe o manifest no precache; repetir com outra revisão
        // faz o Workbox lançar add-to-cache-list-conflicting-entries e o precache inteiro falha.
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        // Sem runtimeCaching: requisições ao Supabase nunca passam pelo cache do service worker.
      },
      // Service worker no `npm run dev` só para testar a PWA: PWA_DEV=true npm run dev
      devOptions: { enabled: process.env.PWA_DEV === 'true', navigateFallback: 'index.html' },
    }),
  ],
  build: {
    rolldownOptions: {
      // Importações opcionais do jsPDF (usadas só por .html() e addSvgAsImage, que o app não chama).
      // Sem isso, ~350 kB de código morto entrariam no precache da PWA.
      external: ['html2canvas', 'canvg', 'dompurify'],
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.spec.ts'],
    setupFiles: ['./src/vitest.setup.ts'],
    // Pré-empacota libs com milhares de arquivos para os testes não importarem um por um.
    deps: { optimizer: { client: { enabled: true, include: [
            '@phosphor-icons/vue',
            'reka-ui',
            '@vueuse/core',
            // Os gráficos importam o Unovis por subcaminho (ColumnChart).
            '@unovis/vue/components/axis',
            '@unovis/vue/components/grouped-bar',
            '@unovis/vue/components/tooltip',
            '@unovis/vue/containers/xy-container',
          ] } } },
  },
})

import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Ícones gerados no build a partir do símbolo da marca. Fundo bege claro (themes.css: --background).
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#fbf8f3' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#fbf8f3' } },
  },
  images: ['public/favicon.svg'],
})

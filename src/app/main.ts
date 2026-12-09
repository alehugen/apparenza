import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { usePwaInstall } from '@/shared/composables/usePwaInstall'
import './styles/main.css'
import App from './App.vue'
import { createAppRouter } from './router'
import { hideSplash } from './splash'

// Começa a ouvir o beforeinstallprompt antes de montar, para não perder o evento.
usePwaInstall()

const app = createApp(App)
const router = createAppRouter()

app.use(createPinia())
app.use(router)

// A tela de carregamento do index.html fica até a sessão e a primeira rota estarem prontas.
router.isReady().then(() => {
  app.mount('#app')
  hideSplash()
})

import { createPinia } from 'pinia'
import { createApp } from 'vue'
import './styles/main.css'
import App from './App.vue'
import { createAppRouter } from './router'

const app = createApp(App)
const router = createAppRouter()

app.use(createPinia())
app.use(router)

// A tela de carregamento do index.html fica até a sessão e a primeira rota estarem prontas.
router.isReady().then(() => app.mount('#app'))

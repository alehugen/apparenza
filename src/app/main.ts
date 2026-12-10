import { createApp, watch } from 'vue'
import { useAuthStore } from '@/modules/auth'
import { usePwaInstall } from '@/shared/composables/usePwaInstall'
import { useTheme } from '@/shared/composables/useTheme'
import './styles/main.css'
import App from './App.vue'
import { createAppPinia } from './pinia'
import { createAppRouter } from './router'
import { reloadOnChunkError } from './router/chunkReload'
import { hideSplash } from './splash'

// Singletons que vivem o app inteiro, iniciados antes de montar:
// o beforeinstallprompt pode chegar cedo, e o tema precisa seguir o sistema desde a abertura.
usePwaInstall()
useTheme()

const app = createApp(App)
const { pinia, resetDataStores } = createAppPinia()
const router = createAppRouter()
reloadOnChunkError(router)

app.use(pinia)
app.use(router)

// Usuário mudou (logout, outra conta): os dados do anterior não podem aparecer para o próximo.
watch(
  () => useAuthStore(pinia).user?.id,
  (id, previous) => {
    if (id !== previous) resetDataStores()
  },
)

// A tela de carregamento fica até a sessão e a primeira rota estarem prontas. Se a primeira rota
// falhar (rede caiu), monta assim mesmo: uma tela de carregamento eterna é pior.
router
  .isReady()
  .catch(() => {})
  .finally(() => {
    app.mount('#app')
    hideSplash()
  })

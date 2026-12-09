import 'vue-router'
import type { AccessMeta } from '@/modules/auth'

declare module 'vue-router' {
  interface RouteMeta extends AccessMeta {
    /** Título da aba do navegador. */
    title?: string
    /** `app` (padrão) tem navegação; `blank` é tela cheia, como o login. */
    layout?: 'app' | 'blank'
  }
}

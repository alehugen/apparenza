import { createRouter, createWebHistory, type RouterHistory } from 'vue-router'
import { authRoutes, resolveAccess, useAuthStore } from '@/modules/auth'
import { salesRoutes } from '@/modules/comercial'
import { financeRoutes } from '@/modules/financeiro'
import { productionRoutes } from '@/modules/producao'
import { trackNavigation } from './navigationState'

export function createAppRouter(history: RouterHistory = createWebHistory()) {
  const router = createRouter({
    history,
    routes: [
      ...authRoutes,
      ...financeRoutes,
      ...productionRoutes,
      ...salesRoutes,
      { path: '/', name: 'home', component: () => import('../pages/HomePage.vue'), meta: { title: 'Início' } },
      {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: () => import('../pages/NotFoundPage.vue'),
        meta: { title: 'Página não encontrada' },
      },
    ],
    scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
  })

  trackNavigation(router)

  router.beforeEach(async (to) => {
    const auth = useAuthStore()
    await auth.init()
    return resolveAccess(to.meta, auth.user, to.fullPath)
  })

  router.afterEach((to) => {
    document.title = to.meta.title ? `${to.meta.title} – Apparenza Hub` : 'Apparenza Hub'
  })

  return router
}

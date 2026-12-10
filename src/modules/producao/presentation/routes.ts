import type { RouteRecordRaw } from 'vue-router'

export const productionRoutes: RouteRecordRaw[] = [
  {
    path: '/producao',
    name: 'production',
    component: () => import('./pages/ProductionStockPage.vue'),
    meta: { title: 'Produção', roles: ['admin'] },
  },
  {
    path: '/producao/laboratorio',
    name: 'production-lab',
    component: () => import('./pages/ProductionLabPage.vue'),
    meta: { title: 'Laboratório', roles: ['admin'] },
  },
]

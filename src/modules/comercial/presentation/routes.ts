import type { RouteRecordRaw } from 'vue-router'

export const salesRoutes: RouteRecordRaw[] = [
  {
    path: '/comercial',
    name: 'sales',
    component: () => import('./pages/SalesDashboardPage.vue'),
    meta: { title: 'Comercial' },
  },
]

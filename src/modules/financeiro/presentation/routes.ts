import type { RouteRecordRaw } from 'vue-router'

export const financeRoutes: RouteRecordRaw[] = [
  {
    path: '/financeiro',
    name: 'finance',
    component: () => import('./pages/FinanceDashboardPage.vue'),
    meta: { title: 'Financeiro', roles: ['admin'] },
  },
]

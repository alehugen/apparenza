import type { RouteRecordRaw } from 'vue-router'

export const financeRoutes: RouteRecordRaw[] = [
  {
    path: '/financeiro',
    name: 'finance',
    component: () => import('./pages/FinanceDashboardPage.vue'),
    meta: { title: 'Financeiro', roles: ['admin'] },
  },
  {
    path: '/financeiro/agenda',
    name: 'finance-payables',
    component: () => import('./pages/FinancePayablesPage.vue'),
    meta: { title: 'Agenda de pagamentos', roles: ['admin'] },
  },
]

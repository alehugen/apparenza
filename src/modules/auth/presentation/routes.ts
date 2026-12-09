import type { RouteRecordRaw } from 'vue-router'

export const authRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('./pages/LoginPage.vue'),
    meta: { guestOnly: true, layout: 'blank', title: 'Entrar' },
  },
  {
    path: '/conta',
    name: 'account',
    component: () => import('./pages/AccountPage.vue'),
    meta: { title: 'Minha conta' },
  },
]

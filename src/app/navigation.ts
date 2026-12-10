import type { Component } from 'vue'
import { PhChartLineUp, PhCoins, PhFlask, PhHouse, PhUserCircle } from '@phosphor-icons/vue'
import type { Role } from '@/modules/auth'

export interface NavItem {
  name: string
  label: string
  icon: Component
  /** Papéis que veem o item; vazio = todos. */
  roles?: Role[]
}

/** Navegação principal. Cada módulo novo entra aqui com a rota que exporta. */
export const navItems: NavItem[] = [
  { name: 'home', label: 'Início', icon: PhHouse },
  { name: 'finance', label: 'Financeiro', icon: PhCoins, roles: ['admin'] },
  { name: 'production', label: 'Produção', icon: PhFlask, roles: ['admin'] },
  { name: 'sales', label: 'Comercial', icon: PhChartLineUp },
  { name: 'account', label: 'Conta', icon: PhUserCircle },
]

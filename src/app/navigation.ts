import type { Component } from 'vue'
import { PhChartLineUp, PhCoins, PhFlask, PhHouse, PhUserCircle } from '@phosphor-icons/vue'

export interface NavItem {
  /** Nome da rota; quem vê o item segue o `meta.roles` dela. */
  name: string
  label: string
  icon: Component
}

/** Navegação principal. Cada módulo novo entra aqui com a rota que exporta. */
export const navItems: NavItem[] = [
  { name: 'home', label: 'Início', icon: PhHouse },
  { name: 'finance', label: 'Financeiro', icon: PhCoins },
  { name: 'production', label: 'Produção', icon: PhFlask },
  { name: 'sales', label: 'Comercial', icon: PhChartLineUp },
  { name: 'account', label: 'Conta', icon: PhUserCircle },
]

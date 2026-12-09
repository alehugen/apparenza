import { readonly, ref } from 'vue'

const STORAGE_KEY = 'apparenza:sidebar-collapsed'

// Estado de módulo: o layout e quem mais precisar veem o mesmo valor.
const collapsed = ref(localStorage.getItem(STORAGE_KEY) === 'true')

function toggle() {
  collapsed.value = !collapsed.value
  localStorage.setItem(STORAGE_KEY, String(collapsed.value))
}

/** Barra lateral do desktop recolhida (só ícones) ou aberta. */
export function useSidebar() {
  return { collapsed: readonly(collapsed), toggle }
}

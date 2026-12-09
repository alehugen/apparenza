import type { Router } from 'vue-router'
import { ref } from 'vue'

/** Atraso antes de mostrar o skeleton: navegação rápida não pisca. */
const SKELETON_DELAY = 150

export const navigationPending = ref(false)

export function trackNavigation(router: Router) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const done = () => {
    clearTimeout(timer)
    navigationPending.value = false
  }

  router.beforeEach((_to, from) => {
    // A primeira navegação fica coberta pela tela de carregamento do index.html.
    if (!from.matched.length) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      navigationPending.value = true
    }, SKELETON_DELAY)
  })
  router.afterEach(done)
  router.onError(done)
}

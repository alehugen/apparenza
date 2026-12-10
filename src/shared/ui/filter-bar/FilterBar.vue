<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { ref, watchEffect } from 'vue'

/** Altura do cabeçalho do celular (h-14), onde a barra gruda abaixo dele. */
const MOBILE_HEADER_PX = 56

const sentinel = ref<HTMLElement | null>(null)
const stuck = ref(false)
const desktop = useMediaQuery('(min-width: 768px)')

// Sentinela logo acima da barra: quando ela passa por baixo do cabeçalho, a barra grudou.
// O observador é recriado se o layout muda (celular/desktop) e desconectado quando a página sai.
watchEffect((onCleanup) => {
  const element = sentinel.value
  if (!element || typeof IntersectionObserver === 'undefined') return
  const observer = new IntersectionObserver(
    ([entry]) => {
      stuck.value = entry ? !entry.isIntersecting : false
    },
    { rootMargin: desktop.value ? '0px' : `-${MOBILE_HEADER_PX}px 0px 0px 0px` },
  )
  observer.observe(element)
  onCleanup(() => observer.disconnect())
})
</script>

<template>
  <div
    ref="sentinel"
    aria-hidden="true"
    class="h-px"
  />
  <!-- Filtros acompanham a rolagem. No celular ficam numa linha só, com rolagem lateral. -->
  <div
    data-test="filter-bar"
    :data-stuck="stuck"
    class="sticky top-below-header z-20 -mx-4 mb-6 flex items-center gap-3 overflow-x-auto bg-background/95 px-4 py-3 backdrop-blur transition-shadow duration-300 ease-soft *:shrink-0 data-[stuck=true]:border-b data-[stuck=true]:shadow-sm md:top-0 md:-mx-10 md:flex-wrap md:overflow-visible md:px-10"
  >
    <slot />
  </div>
</template>

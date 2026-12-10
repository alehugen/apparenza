<script setup lang="ts">
import { PhSidebarSimple, PhSignOut } from '@phosphor-icons/vue'
import { useEventListener } from '@vueuse/core'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { roleLabels, useAuthStore } from '@/modules/auth'
import { BrandLogo } from '@/shared/ui/brand-logo'
import { OfflineBanner } from '@/shared/ui/offline-banner'
import { PageSkeleton } from '@/shared/ui/page-skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/shared/ui/tooltip'
import { navItems } from '../navigation'
import { useCanOpen } from '../useCanOpen'
import { navigationPending } from '../router/navigationState'
import { useSidebar } from './useSidebar'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { collapsed, toggle } = useSidebar()

const canOpen = useCanOpen()
const items = computed(() => navItems.filter((item) => canOpen(item.name)))
// Um módulo fica marcado também nas páginas internas dele (ex.: /financeiro/agenda).
function isCurrent(name: string) {
  const path = router.resolve({ name }).path
  return path === '/' ? route.path === '/' : route.path === path || route.path.startsWith(`${path}/`)
}
const initials = computed(() =>
  (auth.user?.name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join(''),
)

// Sessão encerrada (logout em outra aba, token expirado): volta para o login.
watch(
  () => auth.user,
  (user) => {
    if (!user) router.replace({ name: 'login', query: { redirect: route.fullPath } })
  },
)

// Ctrl+B (Cmd+B no Mac) recolhe e expande o menu, como em editores e no shadcn.
useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
    event.preventDefault()
    toggle()
  }
})

const sidebarItem =
  'group relative flex h-11 items-center gap-3 rounded-full px-3.5 text-sidebar-foreground/80 transition-colors duration-200 outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring/60'
const sidebarIcon = 'size-5 shrink-0 transition-transform duration-200 ease-soft group-hover:scale-110'
const sidebarLabel = computed(() => [
  'truncate whitespace-nowrap transition-opacity duration-200',
  collapsed.value && 'opacity-0',
])
</script>

<template>
  <TooltipProvider :delay-duration="150">
    <div
      class="min-h-dvh transition-[padding] duration-300 ease-soft"
      :class="collapsed ? 'md:pl-18' : 'md:pl-64'"
    >
      <a
        href="#conteudo"
        class="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >Pular para o conteúdo</a>

      <aside
        :data-collapsed="collapsed"
        class="fixed inset-y-0 left-0 z-40 hidden flex-col overflow-hidden bg-sidebar text-sidebar-foreground transition-[width] duration-300 ease-soft md:flex"
        :class="collapsed ? 'w-18' : 'w-64'"
      >
        <RouterLink
          :to="{ name: 'home' }"
          aria-label="Apparenza Hub, início"
          class="relative mx-3 mt-6 mb-10 block h-16 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/60"
        >
          <span
            class="absolute inset-y-0 left-2 flex w-52 flex-col justify-center transition-opacity duration-200"
            :class="collapsed && 'opacity-0'"
          >
            <BrandLogo class="h-10 text-sidebar-foreground" />
            <span class="mt-1 font-heading text-base text-sidebar-foreground/75">Hub</span>
          </span>
          <BrandLogo
            variant="mark"
            class="absolute top-1/2 left-1.5 size-9 -translate-y-1/2 text-sidebar-foreground transition-opacity duration-200"
            :class="collapsed ? 'opacity-100' : 'opacity-0'"
          />
        </RouterLink>

        <nav
          aria-label="Principal"
          class="flex-1 px-3"
        >
          <ul class="space-y-1">
            <li
              v-for="item in items"
              :key="item.name"
            >
              <RouterLink
                v-slot="{ href, navigate }"
                :to="{ name: item.name }"
                custom
              >
                <Tooltip :disabled="!collapsed">
                  <TooltipTrigger as-child>
                    <a
                      :href="href"
                      :aria-current="isCurrent(item.name) ? 'page' : undefined"
                      :class="[sidebarItem, 'aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground']"
                      @click="navigate"
                    >
                      <span
                        class="absolute inset-y-2 left-0 w-1 origin-center rounded-full bg-sidebar-primary transition-transform duration-300 ease-soft"
                        :class="isCurrent(item.name) ? 'scale-y-100' : 'scale-y-0'"
                        aria-hidden="true"
                      />
                      <component
                        :is="item.icon"
                        :class="sidebarIcon"
                        :weight="isCurrent(item.name) ? 'fill' : 'regular'"
                        aria-hidden="true"
                      />
                      <span :class="sidebarLabel">{{ item.label }}</span>
                    </a>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    :side-offset="10"
                  >
                    {{ item.label }}
                  </TooltipContent>
                </Tooltip>
              </RouterLink>
            </li>
          </ul>
        </nav>

        <div class="space-y-1 border-t border-sidebar-border px-3 pt-3 pb-4">
          <div
            v-if="auth.user"
            class="mb-2 flex h-12 items-center gap-3 px-1.5"
          >
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary font-heading text-sm text-sidebar-primary-foreground"
              aria-hidden="true"
            >{{ initials }}</span>
            <span
              class="min-w-0"
              :class="sidebarLabel"
            >
              <span class="block truncate text-sm font-medium">{{ auth.user.name }}</span>
              <span class="block truncate text-xs text-sidebar-foreground/70">{{ roleLabels[auth.user.role] }}</span>
            </span>
          </div>

          <Tooltip :disabled="!collapsed">
            <TooltipTrigger as-child>
              <button
                type="button"
                data-test="toggle-sidebar"
                :aria-expanded="!collapsed"
                aria-keyshortcuts="Control+B"
                :class="[sidebarItem, 'w-full']"
                @click="toggle"
              >
                <PhSidebarSimple
                  :class="[sidebarIcon, 'transition-transform', collapsed && 'rotate-180']"
                  aria-hidden="true"
                />
                <span :class="sidebarLabel">{{ collapsed ? 'Expandir menu' : 'Recolher menu' }}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent
              side="right"
              :side-offset="10"
            >
              Expandir menu (Ctrl+B)
            </TooltipContent>
          </Tooltip>

          <Tooltip :disabled="!collapsed">
            <TooltipTrigger as-child>
              <button
                type="button"
                :class="[sidebarItem, 'w-full']"
                @click="auth.logout()"
              >
                <PhSignOut
                  :class="sidebarIcon"
                  aria-hidden="true"
                />
                <span :class="sidebarLabel">Sair</span>
              </button>
            </TooltipTrigger>
            <TooltipContent
              side="right"
              :side-offset="10"
            >
              Sair
            </TooltipContent>
          </Tooltip>
        </div>
      </aside>

      <header class="sticky top-0 z-30 border-b bg-background/95 pt-safe backdrop-blur md:hidden">
        <RouterLink
          :to="{ name: 'home' }"
          class="flex h-14 items-center gap-3 px-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <BrandLogo
            variant="mark"
            class="size-8 text-brand"
          />
          <span class="font-heading text-lg">Apparenza Hub</span>
        </RouterLink>
      </header>

      <OfflineBanner />

      <main
        id="conteudo"
        class="px-4 pt-6 pb-28 md:px-10 md:py-10"
      >
        <PageSkeleton v-if="navigationPending" />
        <slot v-else />
      </main>

      <nav
        aria-label="Principal (celular)"
        class="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 pb-safe backdrop-blur md:hidden"
      >
        <ul class="flex">
          <li
            v-for="item in items"
            :key="item.name"
            class="flex-1"
          >
            <RouterLink
              v-slot="{ href, navigate }"
              :to="{ name: item.name }"
              custom
            >
              <a
                :href="href"
                :aria-current="isCurrent(item.name) ? 'page' : undefined"
                class="group flex h-16 flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-none aria-[current=page]:text-primary"
                @click="navigate"
              >
                <span
                  class="flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-300 ease-soft group-focus-visible:ring-3 group-focus-visible:ring-ring/50 group-active:scale-95 group-aria-[current=page]:bg-secondary"
                >
                  <component
                    :is="item.icon"
                    class="size-6 transition-transform duration-200 ease-soft"
                    :weight="isCurrent(item.name) ? 'fill' : 'regular'"
                    aria-hidden="true"
                  />
                </span>
                {{ item.label }}
              </a>
            </RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </TooltipProvider>
</template>

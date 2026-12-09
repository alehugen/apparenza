<script setup lang="ts">
import { PhSignOut } from '@phosphor-icons/vue'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { roleLabels, useAuthStore } from '@/modules/auth'
import { BrandLogo } from '@/shared/ui/brand-logo'
import { OfflineBanner } from '@/shared/ui/offline-banner'
import { navItems } from '../navigation'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const items = computed(() => navItems.filter((item) => auth.can(item.roles)))

// Sessão encerrada (logout em outra aba, token expirado): volta para o login.
watch(
  () => auth.user,
  (user) => {
    if (!user) router.replace({ name: 'login', query: { redirect: route.fullPath } })
  },
)

async function logout() {
  await auth.logout()
}
</script>

<template>
  <div class="min-h-dvh md:pl-64">
    <a
      href="#conteudo"
      class="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >Pular para o conteúdo</a>

    <aside class="fixed inset-y-0 left-0 hidden w-64 flex-col bg-sidebar text-sidebar-foreground md:flex">
      <RouterLink
        :to="{ name: 'home' }"
        class="mx-4 mt-6 mb-10 block rounded-lg px-2 py-2 outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/60"
      >
        <BrandLogo class="h-10 text-sidebar-foreground" />
        <span class="mt-2 block font-heading text-lg text-sidebar-foreground/80">Hub</span>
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
              v-slot="{ href, navigate, isExactActive }"
              :to="{ name: item.name }"
              custom
            >
              <a
                :href="href"
                :aria-current="isExactActive ? 'page' : undefined"
                class="relative flex h-11 items-center gap-3 rounded-full px-4 text-sidebar-foreground/80 transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring/60 aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground"
                @click="navigate"
              >
                <span
                  v-if="isExactActive"
                  class="absolute inset-y-2 left-0 w-1 rounded-full bg-sidebar-primary"
                  aria-hidden="true"
                />
                <component
                  :is="item.icon"
                  class="size-5"
                  :weight="isExactActive ? 'fill' : 'regular'"
                  aria-hidden="true"
                />
                {{ item.label }}
              </a>
            </RouterLink>
          </li>
        </ul>
      </nav>

      <div
        v-if="auth.user"
        class="m-3 flex items-center gap-3 rounded-2xl border border-sidebar-border px-4 py-3"
      >
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">
            {{ auth.user.name }}
          </p>
          <p class="truncate text-xs text-sidebar-foreground/70">
            {{ roleLabels[auth.user.role] }}
          </p>
        </div>
        <button
          type="button"
          aria-label="Sair"
          title="Sair"
          class="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-sidebar-foreground/80 transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring/60"
          @click="logout"
        >
          <PhSignOut
            class="size-5"
            aria-hidden="true"
          />
        </button>
      </div>
    </aside>

    <header class="sticky top-0 z-30 border-b bg-background pt-safe md:hidden">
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
      <slot />
    </main>

    <nav
      aria-label="Principal (celular)"
      class="fixed inset-x-0 bottom-0 z-30 border-t bg-card pb-safe md:hidden"
    >
      <ul class="flex">
        <li
          v-for="item in items"
          :key="item.name"
          class="flex-1"
        >
          <RouterLink
            v-slot="{ href, navigate, isExactActive }"
            :to="{ name: item.name }"
            custom
          >
            <a
              :href="href"
              :aria-current="isExactActive ? 'page' : undefined"
              class="flex h-16 flex-col items-center justify-center gap-1 text-xs text-muted-foreground outline-none focus-visible:bg-muted aria-[current=page]:text-primary"
              @click="navigate"
            >
              <component
                :is="item.icon"
                class="size-6"
                :weight="isExactActive ? 'fill' : 'regular'"
                aria-hidden="true"
              />
              {{ item.label }}
            </a>
          </RouterLink>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { PhSignOut } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'
import { InstallApp } from '@/shared/ui/install-app'
import { PageHeader } from '@/shared/ui/page-header'
import { ThemeSwitcher } from '@/shared/ui/theme-switcher'
import { useAuthStore } from '../..'
import { roleLabels } from '../roleLabels'

const auth = useAuthStore()
const router = useRouter()

const initials = computed(() =>
  (auth.user?.name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join(''),
)

async function logout() {
  await auth.logout()
  await router.replace({ name: 'login' })
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <PageHeader
      title="Minha conta"
      description="Seus dados de acesso e preferências."
    />

    <div class="grid gap-4 md:grid-cols-2">
      <Card v-if="auth.user">
        <CardHeader>
          <CardTitle>Perfil</CardTitle>
        </CardHeader>
        <CardContent class="flex items-center gap-4">
          <span
            class="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-xl text-primary-foreground"
            aria-hidden="true"
          >
            {{ initials }}
          </span>
          <div class="min-w-0">
            <p class="truncate font-medium">
              {{ auth.user.name }}
            </p>
            <p class="truncate text-sm text-muted-foreground">
              {{ auth.user.email }}
            </p>
            <Badge
              variant="secondary"
              class="mt-2"
            >
              {{ roleLabels[auth.user.role] }}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Aparência</CardTitle>
          <CardDescription>Escolha o tema claro, escuro ou o do sistema.</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeSwitcher />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Aplicativo</CardTitle>
          <CardDescription>Instale o hub para abrir direto da tela inicial, como um app.</CardDescription>
        </CardHeader>
        <CardContent>
          <InstallApp />
        </CardContent>
      </Card>
    </div>

    <Button
      data-test="logout"
      variant="outline"
      class="mt-8 w-full md:w-auto"
      @click="logout"
    >
      <PhSignOut aria-hidden="true" />
      Sair
    </Button>
  </div>
</template>

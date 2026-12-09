<script setup lang="ts">
import { PhEye, PhEyeSlash, PhFlask, PhSpinnerGap, PhWarningCircle } from '@phosphor-icons/vue'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOnline } from '@/shared/composables/useOnline'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert'
import { BrandLogo } from '@/shared/ui/brand-logo'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { demoAccounts, isDemoMode, useAuthStore } from '../..'
import { safeRedirect } from '../authGuard'
import { roleLabels } from '../roleLabels'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const online = useOnline()

const email = ref('')
const password = ref('')
const showPassword = ref(false)

function fillWith(account: (typeof demoAccounts)[number]) {
  email.value = account.email
  password.value = account.password
}

async function submit() {
  const signedIn = await auth.login({ email: email.value, password: password.value })
  if (signedIn) await router.replace(safeRedirect(route.query.redirect) ?? { name: 'home' })
}
</script>

<template>
  <div class="grid min-h-dvh md:grid-cols-2">
    <section class="relative hidden overflow-hidden bg-sidebar text-sidebar-foreground md:block">
      <!-- Foto da loja como textura: tingida pelo vinho e apagada no topo para não disputar com o logo. -->
      <img
        src="/brand/login-background.webp"
        alt=""
        aria-hidden="true"
        class="absolute inset-0 size-full animate-in object-cover opacity-30 mix-blend-luminosity duration-1000 ease-soft fade-in zoom-in-105"
      >
      <div
        class="absolute inset-0 bg-linear-to-b from-sidebar via-sidebar/55 to-sidebar/90"
        aria-hidden="true"
      />

      <div class="relative flex h-full flex-col justify-between p-12">
        <BrandLogo class="h-14 animate-in text-sidebar-foreground duration-700 ease-soft fade-in" />
        <div class="animate-in duration-700 ease-soft fill-mode-both delay-150 fade-in slide-in-from-bottom-4">
          <h1 class="text-4xl leading-tight">
            Apparenza Hub
          </h1>
          <p class="mt-3 max-w-sm text-lg text-sidebar-foreground/85">
            Indicadores financeiros, produção e vendas da farmácia em um só lugar.
          </p>
        </div>
        <p class="text-sm text-sidebar-foreground/70">
          Uso interno da Apparenza Farmácia de Manipulação
        </p>
      </div>
    </section>

    <main class="flex items-center justify-center px-6 py-10 pt-safe pb-safe">
      <div class="w-full max-w-sm animate-in duration-700 ease-soft fill-mode-both delay-300 fade-in slide-in-from-bottom-4">
        <BrandLogo
          align="center"
          class="mb-10 h-12 text-brand md:hidden"
        />

        <h2 class="text-2xl">
          Entrar
        </h2>
        <p class="mt-1 text-sm text-muted-foreground">
          Use seu e-mail e senha de acesso.
        </p>

        <Alert
          v-if="isDemoMode"
          role="note"
          class="mt-6"
        >
          <PhFlask aria-hidden="true" />
          <AlertTitle>Modo demonstração</AlertTitle>
          <AlertDescription>
            O Supabase ainda não está configurado. Entre com uma conta de teste:
            <div class="mt-3 flex flex-wrap gap-2">
              <Button
                v-for="account in demoAccounts"
                :key="account.email"
                :data-test="`demo-${account.role}`"
                type="button"
                variant="outline"
                @click="fillWith(account)"
              >
                {{ roleLabels[account.role] }}
              </Button>
            </div>
          </AlertDescription>
        </Alert>

        <form
          class="mt-8 space-y-5"
          novalidate
          @submit.prevent="submit"
        >
          <div class="space-y-2">
            <Label for="email">E-mail</Label>
            <Input
              id="email"
              v-model="email"
              type="email"
              inputmode="email"
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
              required
            />
          </div>

          <div class="space-y-2">
            <Label for="password">Senha</Label>
            <div class="relative">
              <Input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                class="pr-12"
                required
              />
              <button
                type="button"
                :aria-label="showPassword ? 'Esconder senha' : 'Mostrar senha'"
                :aria-pressed="showPassword"
                class="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                @click="showPassword = !showPassword"
              >
                <component
                  :is="showPassword ? PhEyeSlash : PhEye"
                  class="size-5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <Alert
            v-if="auth.error"
            :key="auth.error"
            variant="destructive"
            class="animate-in duration-300 ease-soft fade-in slide-in-from-top-1"
          >
            <PhWarningCircle aria-hidden="true" />
            <AlertDescription>{{ auth.error }}</AlertDescription>
          </Alert>

          <Button
            type="submit"
            size="lg"
            class="w-full"
            :disabled="auth.submitting || !online"
          >
            <PhSpinnerGap
              v-if="auth.submitting"
              class="animate-spin"
              aria-hidden="true"
            />
            {{ auth.submitting ? 'Entrando…' : 'Entrar' }}
          </Button>
          <p
            v-if="!online"
            class="text-center text-sm text-muted-foreground"
          >
            Sem conexão. Conecte-se à internet para entrar.
          </p>
        </form>
      </div>
    </main>
  </div>
</template>

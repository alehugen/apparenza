import { supabase } from '@/shared/infrastructure/supabase/client'
import { createDemoAuthRepository, DEMO_ACCOUNTS } from './infrastructure/demoAuthRepository'
import { createSupabaseAuthRepository } from './infrastructure/supabaseAuthRepository'
import { createAuthStore } from './presentation/stores/authStore'

/** Sem Supabase configurado no .env, o login usa contas de teste locais. */
export const isDemoMode = supabase === null
export const demoAccounts = isDemoMode ? DEMO_ACCOUNTS : []

const repository = supabase ? createSupabaseAuthRepository(supabase.auth) : createDemoAuthRepository()

export const useAuthStore = createAuthStore(repository)

export { authRoutes } from './presentation/routes'
export { resolveAccess, safeRedirect, type AccessMeta } from './presentation/authGuard'
export { roleLabels } from './presentation/roleLabels'
export { canAccess, type Role, type User } from './domain/user'

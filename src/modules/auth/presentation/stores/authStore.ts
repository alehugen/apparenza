import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { getCurrentUser } from '../../application/getCurrentUser'
import { signIn } from '../../application/signIn'
import { signOut } from '../../application/signOut'
import { watchUser } from '../../application/watchUser'
import type { AuthRepository } from '../../domain/authRepository'
import type { Credentials } from '../../domain/credentials'
import { canAccess, type Role, type User } from '../../domain/user'
import { authErrorMessages } from '../authErrorMessages'

export function createAuthStore(repo: AuthRepository) {
  return defineStore('auth', () => {
    const user = ref<User | null>(null)
    const ready = ref(false)
    const submitting = ref(false)
    const error = ref<string | null>(null)
    let initializing: Promise<void> | null = null

    const isAuthenticated = computed(() => user.value !== null)

    function init() {
      initializing ??= (async () => {
        try {
          user.value = await getCurrentUser(repo)
        } catch {
          user.value = null
        }
        watchUser(repo, (next) => {
          user.value = next
        })
        ready.value = true
      })()
      return initializing
    }

    async function login(credentials: Credentials) {
      submitting.value = true
      error.value = null
      try {
        const result = await signIn(repo, credentials)
        if (!result.ok) {
          error.value = authErrorMessages[result.error]
          return false
        }
        user.value = result.value
        return true
      } catch {
        error.value = authErrorMessages.unknown
        return false
      } finally {
        submitting.value = false
      }
    }

    async function logout() {
      await signOut(repo)
      user.value = null
    }

    const can = (roles?: readonly Role[]) => canAccess(user.value, roles)

    return { user, ready, submitting, error, isAuthenticated, init, login, logout, can }
  })
}

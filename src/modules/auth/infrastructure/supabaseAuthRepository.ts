import { isAuthApiError, isAuthRetryableFetchError, type SupabaseClient } from '@supabase/supabase-js'
import { err, ok } from '@/shared/domain/result'
import type { AuthError } from '../domain/authError'
import type { AuthRepository } from '../domain/authRepository'
import { decodeJwtPayload, toUser, type AuthClaims } from './userMapper'

function toAuthError(error: unknown): AuthError {
  if (isAuthRetryableFetchError(error)) return 'network'
  if (isAuthApiError(error) && error.code === 'invalid_credentials') return 'invalid-credentials'
  return 'unknown'
}

function userFromToken(token: string) {
  const claims = decodeJwtPayload(token)
  return claims ? toUser(claims) : null
}

export function createSupabaseAuthRepository(auth: SupabaseClient['auth']): AuthRepository {
  return {
    async signIn(credentials) {
      const { data, error } = await auth.signInWithPassword(credentials)
      if (error || !data.session) return err(toAuthError(error))

      const user = userFromToken(data.session.access_token)
      if (!user) {
        await auth.signOut()
        return err('missing-role')
      }
      return ok(user)
    },

    async signOut() {
      await auth.signOut()
    },

    async currentUser() {
      // getClaims verifica o JWT; aqui é seguro chamar o auth (fora do onAuthStateChange).
      const { data } = await auth.getClaims()
      return data ? toUser(data.claims as AuthClaims) : null
    },

    onUserChange(listener) {
      // Dentro deste callback o Supabase pede para não chamar métodos async do auth: decodifica o token direto.
      const { data } = auth.onAuthStateChange((_event, session) => {
        listener(session ? userFromToken(session.access_token) : null)
      })
      return () => data.subscription.unsubscribe()
    },
  }
}

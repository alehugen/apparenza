import type { RouteLocationRaw } from 'vue-router'
import { canAccess, type Role, type User } from '../domain/user'

export interface AccessMeta {
  /** Abre sem login. */
  public?: boolean
  /** Só para quem não está logado (ex.: login). */
  guestOnly?: boolean
  /** Papéis que podem abrir; vazio = qualquer usuário logado. */
  roles?: readonly Role[]
}

/** Toda rota exige login, a menos que seja `public`. */
export function resolveAccess(meta: AccessMeta, user: User | null, fullPath: string): true | RouteLocationRaw {
  if (meta.public) return true
  if (meta.guestOnly) return user ? { name: 'home' } : true
  if (!user) return { name: 'login', query: { redirect: fullPath } }
  return canAccess(user, meta.roles) ? true : { name: 'home' }
}

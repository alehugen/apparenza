import { isRole, type User } from '../domain/user'

export interface AuthClaims {
  sub?: string
  email?: string
  user_role?: unknown
  user_metadata?: { full_name?: unknown }
}

/** Lê o payload de um JWT sem verificar a assinatura: serve só para a UI; quem protege os dados é o RLS. */
export function decodeJwtPayload(token: string): AuthClaims | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)) as AuthClaims
  } catch {
    return null
  }
}

export function toUser(claims: AuthClaims): User | null {
  if (!claims.sub || !isRole(claims.user_role)) return null
  const email = claims.email ?? ''
  const fullName = claims.user_metadata?.full_name
  return {
    id: claims.sub,
    email,
    name: typeof fullName === 'string' && fullName.trim() ? fullName.trim() : email.split('@')[0]!,
    role: claims.user_role,
  }
}

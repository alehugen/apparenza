export const ROLES = ['admin', 'operacional'] as const
export type Role = (typeof ROLES)[number]

export interface User {
  id: string
  email: string
  name: string
  role: Role
}

export function isRole(value: unknown): value is Role {
  return ROLES.includes(value as Role)
}

/** Sem papéis exigidos, basta estar autenticado. Admin acessa tudo. */
export function canAccess(user: User | null, roles: readonly Role[] = []): boolean {
  if (!user) return false
  return roles.length === 0 || user.role === 'admin' || roles.includes(user.role)
}

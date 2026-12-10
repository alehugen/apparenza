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

/** Iniciais para o avatar: as duas primeiras palavras do nome ("Ana Souza" vira "AS"). */
export function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

import type { Result } from '@/shared/domain/result'
import type { AuthError } from './authError'
import type { Credentials } from './credentials'
import type { User } from './user'

export interface AuthRepository {
  signIn(credentials: Credentials): Promise<Result<User, AuthError>>
  signOut(): Promise<void>
  currentUser(): Promise<User | null>
  /** Avisa a cada mudança de sessão (login, logout, token renovado). Retorna a função que cancela. */
  onUserChange(listener: (user: User | null) => void): () => void
}

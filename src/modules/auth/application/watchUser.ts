import type { AuthRepository } from '../domain/authRepository'
import type { User } from '../domain/user'

export const watchUser = (repo: AuthRepository, listener: (user: User | null) => void) => repo.onUserChange(listener)

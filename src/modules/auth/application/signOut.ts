import type { AuthRepository } from '../domain/authRepository'

export const signOut = (repo: AuthRepository) => repo.signOut()

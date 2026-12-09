import type { AuthRepository } from '../domain/authRepository'

export const getCurrentUser = (repo: AuthRepository) => repo.currentUser()

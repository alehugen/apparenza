import type { Result } from '@/shared/domain/result'
import type { AuthError } from '../domain/authError'
import type { AuthRepository } from '../domain/authRepository'
import { validateCredentials, type Credentials } from '../domain/credentials'
import type { User } from '../domain/user'

export async function signIn(repo: AuthRepository, input: Credentials): Promise<Result<User, AuthError>> {
  const credentials = validateCredentials(input)
  if (!credentials.ok) return credentials
  return repo.signIn(credentials.value)
}

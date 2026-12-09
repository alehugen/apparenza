import { err, ok, type Result } from '@/shared/domain/result'
import type { AuthError } from './authError'

export interface Credentials {
  email: string
  password: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateCredentials(input: Credentials): Result<Credentials, AuthError> {
  const email = input.email.trim().toLowerCase()
  if (!EMAIL.test(email)) return err('invalid-email')
  if (!input.password) return err('empty-password')
  return ok({ email, password: input.password })
}

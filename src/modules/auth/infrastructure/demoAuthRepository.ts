import { err, ok } from '@/shared/domain/result'
import type { AuthRepository } from '../domain/authRepository'
import type { Role, User } from '../domain/user'

export interface DemoAccount {
  email: string
  password: string
  role: Role
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: 'admin@demo.apparenza', password: 'demo1234', role: 'admin' },
  { email: 'operacional@demo.apparenza', password: 'demo1234', role: 'operacional' },
]

const SESSION_KEY = 'apparenza:demo-session'

function toUser(account: DemoAccount): User {
  return { id: `demo-${account.role}`, email: account.email, name: `Demo ${account.role}`, role: account.role }
}

/**
 * shortcut: login local, sem servidor, para navegar o app antes do Supabase existir;
 * deixa de ser usado sozinho quando o .env tiver VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.
 */
export function createDemoAuthRepository(): AuthRepository {
  const listeners = new Set<(user: User | null) => void>()

  const current = () => {
    const account = DEMO_ACCOUNTS.find((a) => a.email === localStorage.getItem(SESSION_KEY))
    return account ? toUser(account) : null
  }
  const notify = () => listeners.forEach((listener) => listener(current()))

  return {
    async signIn({ email, password }) {
      const account = DEMO_ACCOUNTS.find((a) => a.email === email && a.password === password)
      if (!account) return err('invalid-credentials')
      localStorage.setItem(SESSION_KEY, account.email)
      notify()
      return ok(toUser(account))
    },
    async signOut() {
      localStorage.removeItem(SESSION_KEY)
      notify()
    },
    async currentUser() {
      return current()
    },
    onUserChange(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

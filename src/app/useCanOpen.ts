import { useRouter } from 'vue-router'
import { useAuthStore } from '@/modules/auth'

/** Se o usuário pode abrir a rota: os papéis vêm só do `meta.roles` dela, a única fonte. */
export function useCanOpen() {
  const router = useRouter()
  const auth = useAuthStore()
  return (name: string) => auth.can(router.resolve({ name }).meta.roles)
}

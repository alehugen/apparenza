import type { AuthError } from '../domain/authError'

export const authErrorMessages: Record<AuthError, string> = {
  'invalid-email': 'Informe um e-mail válido.',
  'empty-password': 'Informe a senha.',
  'invalid-credentials': 'E-mail ou senha incorretos.',
  'missing-role': 'Seu usuário ainda não tem acesso liberado. Fale com um administrador.',
  network: 'Sem conexão com o servidor. Verifique a internet e tente de novo.',
  unknown: 'Não foi possível entrar agora. Tente de novo em instantes.',
}

/** Parcela a pagar, como a agenda do sistema da farmácia gera a partir das notas lançadas. */
export interface Payable {
  id: string
  /** Filial que deve (ex.: "Biolife – Produção"). */
  branch: string
  supplier: string
  /** Conta do plano (ex.: "Matéria-prima para estoque"). */
  account: string
  /** Número da fatura ou nota fiscal. */
  invoice: string
  installment: number
  /** AAAA-MM-DD. */
  dueDate: string
  /** Saldo em aberto da parcela. */
  amount: number
  note?: string
}

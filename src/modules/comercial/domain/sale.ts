export interface Seller {
  /** Código do vendedor no sistema da farmácia. */
  code: number
  name: string
}

/** Situação do pagamento, como o sistema informa. */
export type PaymentStatus = 'pago' | 'pendente' | 'convenio'

/** Uma venda (o pedido inteiro, com todos os itens somados). */
export interface Sale {
  id: number
  /** AAAA-MM-DD. */
  date: string
  seller: Seller
  payment: PaymentStatus
  cancelled: boolean
  value: number
}

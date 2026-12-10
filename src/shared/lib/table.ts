/** Tabela pronta para exibir: o mesmo modelo serve à tela ("Ver como tabela") e ao PDF. */
export interface TableModel {
  head: string[]
  /** Alinhamento por coluna; números à direita. */
  align?: ('left' | 'right')[]
  body: string[][]
}

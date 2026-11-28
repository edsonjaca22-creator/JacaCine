export interface Channel {
  /** Identificador estável (URL do stream). */
  id: string
  name: string
  logo: string
  groups: string[]
  /** Código ISO de 2 letras (extraído do tvg-id), quando disponível. */
  country: string
  url: string
  /** Nome normalizado (sem acentos, minúsculas). */
  nameNorm: string
  /** Texto indexado para pesquisa: nome + categorias + país. */
  search: string
}
export type Status = 'idle' | 'loading' | 'ready' | 'error'

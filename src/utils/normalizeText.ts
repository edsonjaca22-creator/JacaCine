/** Remove acentos e converte para minúsculas, para pesquisas tolerantes. */
export function normalizeText(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

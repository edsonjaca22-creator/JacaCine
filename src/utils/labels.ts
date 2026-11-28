const PT: Record<string, string> = {
  Animation: 'Animação', Auto: 'Automóvel', Business: 'Negócios', Classic: 'Clássicos', Comedy: 'Comédia',
  Cooking: 'Culinária', Culture: 'Cultura', Documentary: 'Documentários', Education: 'Educação',
  Entertainment: 'Entretenimento', Family: 'Família', General: 'Geral', Interactive: 'Interativo', Kids: 'Infantil',
  Legislative: 'Legislativo', Lifestyle: 'Estilo de vida', Movies: 'Filmes', Music: 'Música', News: 'Notícias',
  Outdoor: 'Ar livre', Public: 'Público', Religious: 'Religião', Science: 'Ciência', Series: 'Séries',
  Shop: 'Compras', Sports: 'Desporto', Travel: 'Viagens', Weather: 'Meteorologia', Undefined: 'Sem categoria',
}
export const groupLabel = (g: string) => PT[g] ?? g

const dn = (() => { try { return new Intl.DisplayNames(['pt'], { type: 'region' }) } catch { return null } })()
const cache = new Map<string, string>()
const fixCode = (c: string) => (c === 'UK' ? 'GB' : c)
export function countryName(code: string): string {
  let v = cache.get(code)
  if (v === undefined) {
    try { v = dn?.of(fixCode(code)) ?? code } catch { v = code }
    cache.set(code, v)
  }
  return v
}
export const flag = (code: string) =>
  /^[A-Z]{2}$/.test(fixCode(code))
    ? String.fromCodePoint(...[...fixCode(code)].map((ch) => 127397 + ch.charCodeAt(0)))
    : ''

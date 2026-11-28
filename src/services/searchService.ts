import type { Channel } from '../types/channel'
import { normalizeText } from '../utils/normalizeText'

export interface SearchOptions { query: string; group?: string; country?: string }

/** Filtragem em memória: todos os termos têm de aparecer (nome, categoria ou país). */
export function searchChannels(list: Channel[], { query, group, country }: SearchOptions): Channel[] {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean)
  if (!tokens.length && !group && !country) return list
  const hits: { c: Channel; score: number }[] = []
  for (const c of list) {
    if (group && !c.groups.includes(group)) continue
    if (country && c.country !== country) continue
    let ok = true
    for (const t of tokens) if (!c.search.includes(t)) { ok = false; break }
    if (!ok) continue
    const score = !tokens.length ? 0 : c.nameNorm.startsWith(tokens[0]) ? 0 : c.nameNorm.includes(tokens[0]) ? 1 : 2
    hits.push({ c, score })
  }
  if (tokens.length) hits.sort((a, b) => a.score - b.score)
  return hits.map((h) => h.c)
}

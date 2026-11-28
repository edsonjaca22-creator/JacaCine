import type { Channel } from '../types/channel'
import { normalizeText } from '../utils/normalizeText'
import { countryName, groupLabel } from '../utils/labels'

const ATTR = /([\w-]+)="([^"]*)"/g

function safeUrl(u: string): boolean {
  if (!/^https?:\/\//i.test(u)) return false // só http(s): nunca javascript:, data:, etc.
  try { new URL(u); return true } catch { return false }
}

/** Extrai o código do país do tvg-id (ex.: "CNN.us@SD" → "US"). */
function countryFromId(tvgId: string): string {
  const base = tvgId.split('@')[0]
  const i = base.lastIndexOf('.')
  const suffix = i >= 0 ? base.slice(i + 1) : ''
  return /^[a-z]{2}$/i.test(suffix) ? suffix.toUpperCase() : ''
}

/** Analisa texto M3U. O conteúdo é tratado apenas como dados, nunca executado. */
export function parseM3U(text: string): Channel[] {
  const out: Channel[] = []
  const seen = new Set<string>()
  let pending: { name: string; attrs: Record<string, string> } | null = null

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('#EXTINF')) {
      const q = line.lastIndexOf('"')
      const comma = line.indexOf(',', q + 1)
      const head = comma >= 0 ? line.slice(0, comma) : line
      const attrs: Record<string, string> = {}
      for (const m of head.matchAll(ATTR)) attrs[m[1].toLowerCase()] = m[2]
      pending = { name: comma >= 0 ? line.slice(comma + 1).trim() : '', attrs }
    } else if (line[0] === '#') {
      continue
    } else if (pending) {
      const { name, attrs } = pending
      pending = null
      if (!name || !safeUrl(line) || seen.has(line)) continue
      const groups = (attrs['group-title'] ?? '').split(';').map((g) => g.trim()).filter(Boolean)
      if (groups.some((g) => g.toLowerCase() === 'xxx')) continue // conteúdo adulto fora da plataforma
      const country = countryFromId(attrs['tvg-id'] ?? '')
      const logo = safeUrl(attrs['tvg-logo'] ?? '') ? attrs['tvg-logo'] : ''
      seen.add(line)
      out.push({
        id: line, name, logo, groups, country, url: line,
        nameNorm: normalizeText(name),
        search: normalizeText([name, ...groups, ...groups.map(groupLabel), country && countryName(country), country].join(' ')),
      })
    }
  }
  return out
}

import type { Channel } from '../types/channel'
import { parseM3U } from './m3uParser'

export const PLAYLIST_URL = 'https://iptv-org.github.io/iptv/index.m3u'
const PROXY_URL = `${import.meta.env.BASE_URL}iptv-proxy/index.m3u`
const TTL = 6 * 60 * 60 * 1000 // 6 horas
const DB = 'jacacine', STORE = 'kv', KEY = 'playlist'

interface Cached { channels: Channel[]; savedAt: number }

function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE)
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}
async function idb<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb()
  return new Promise((res, rej) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE))
    req.onsuccess = () => res(req.result)
    req.onerror = () => rej(req.error)
  })
}

export async function getCached(): Promise<Cached | null> {
  try { return ((await idb('readonly', (s) => s.get(KEY))) as Cached | undefined) ?? null } catch { return null }
}
async function setCached(v: Cached) { try { await idb('readwrite', (s) => s.put(v, KEY)) } catch { /* cache é opcional */ } }

async function download(url: string): Promise<string> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 45000)
  try {
    const r = await fetch(url, { signal: ctrl.signal })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const text = await r.text()
    if (!text.trimStart().startsWith('#EXTM3U')) throw new Error('Resposta não é uma lista M3U válida')
    return text
  } finally { clearTimeout(t) }
}

export interface LoadResult { channels: Channel[]; savedAt: number; fromCache: boolean }

/** Usa a cache se for recente; caso contrário (ou com force) descarrega a lista original. */
export async function fetchPlaylist(force = false): Promise<LoadResult> {
  const cached = await getCached()
  if (!force && cached && Date.now() - cached.savedAt < TTL) return { ...cached, fromCache: true }
  let text: string
  try { text = await download(PLAYLIST_URL) } catch (e1) {
    try { text = await download(PROXY_URL) } catch {
      if (cached) return { ...cached, fromCache: true } // offline: mantém a última lista
      throw new Error(
        e1 instanceof DOMException && e1.name === 'AbortError'
          ? 'O pedido demorou demasiado. Verifica a ligação e tenta novamente.'
          : 'Não foi possível descarregar a lista de canais. Verifica a ligação à internet e tenta novamente.',
      )
    }
  }
  const channels = parseM3U(text)
  if (!channels.length) throw new Error('A lista foi descarregada, mas não contém canais válidos.')
  const savedAt = Date.now()
  await setCached({ channels, savedAt })
  return { channels, savedAt, fromCache: false }
}

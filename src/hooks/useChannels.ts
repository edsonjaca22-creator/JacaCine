import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Channel, Status } from '../types/channel'
import { fetchPlaylist, getCached } from '../services/playlistService'

const PRESET = ['Sports', 'News', 'Entertainment', 'Movies', 'Music', 'Kids', 'Documentary']

export type LoadOutcome = { ok: true; count: number; fromCache: boolean } | { ok: false; error: string }

export function useChannels() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const busy = useRef(false)
  const countRef = useRef(0)

  // Ao abrir a app, mostra a lista guardada (sem rede), se existir.
  useEffect(() => {
    let live = true
    getCached().then((c) => {
      if (!live || !c || countRef.current) return
      countRef.current = c.channels.length
      setChannels(c.channels); setSavedAt(c.savedAt); setStatus('ready')
    })
    return () => { live = false }
  }, [])

  const load = useCallback(async (force = false): Promise<LoadOutcome> => {
    if (busy.current) return { ok: false, error: 'Já existe um carregamento em curso.' }
    busy.current = true
    setStatus('loading'); setError(null)
    try {
      const r = await fetchPlaylist(force)
      countRef.current = r.channels.length
      setChannels(r.channels); setSavedAt(r.savedAt); setStatus('ready')
      return { ok: true, count: r.channels.length, fromCache: r.fromCache }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erro desconhecido.'
      setError(msg); setStatus(countRef.current ? 'ready' : 'error')
      return { ok: false, error: msg }
    } finally { busy.current = false }
  }, [])

  const facets = useMemo(() => {
    const g = new Map<string, number>(), c = new Map<string, number>()
    for (const ch of channels) {
      for (const x of ch.groups) g.set(x, (g.get(x) ?? 0) + 1)
      if (ch.country) c.set(ch.country, (c.get(ch.country) ?? 0) + 1)
    }
    const groups = [...g.entries()].sort((a, b) => {
      const ia = PRESET.indexOf(a[0]), ib = PRESET.indexOf(b[0])
      if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
      return b[1] - a[1]
    })
    return { groups, countries: [...c.entries()] }
  }, [channels])

  return { channels, status, error, savedAt, load, facets }
}

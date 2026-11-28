import { useCallback, useState } from 'react'

function read<T>(key: string): T[] {
  try { const v = JSON.parse(localStorage.getItem(key) ?? '[]'); return Array.isArray(v) ? v : [] } catch { return [] }
}
/** Lista guardada no LocalStorage (favoritos, recentes). */
export function usePersistentList<T extends { id: string }>(key: string, max = Infinity) {
  const [items, setItems] = useState<T[]>(() => read<T>(key))
  const save = useCallback((next: T[]) => {
    setItems(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* quota cheia: mantém em memória */ }
  }, [key])
  return { items, save, max }
}

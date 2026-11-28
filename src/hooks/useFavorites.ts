import { useCallback } from 'react'
import type { Channel } from '../types/channel'
import { usePersistentList } from './usePersistentList'

export function useFavorites() {
  const { items, save } = usePersistentList<Channel>('jacacine:favorites')
  const isFav = useCallback((id: string) => items.some((c) => c.id === id), [items])
  /** Devolve true se o canal foi adicionado, false se foi removido. */
  const toggle = useCallback((c: Channel) => {
    const has = items.some((x) => x.id === c.id)
    save(has ? items.filter((x) => x.id !== c.id) : [c, ...items])
    return !has
  }, [items, save])
  return { favorites: items, isFav, toggle }
}

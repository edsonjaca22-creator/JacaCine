import { useCallback } from 'react'
import type { Channel } from '../types/channel'
import { usePersistentList } from './usePersistentList'

export function useRecent() {
  const { items, save } = usePersistentList<Channel>('jacacine:recent')
  const push = useCallback((c: Channel) => save([c, ...items.filter((x) => x.id !== c.id)].slice(0, 20)), [items, save])
  return { recent: items, push }
}

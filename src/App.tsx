import { useCallback, useEffect, useState } from 'react'
import type { Channel } from './types/channel'
import Navbar, { type Page } from './components/Navbar'
import Toasts, { type ToastItem } from './components/Toasts'
import VideoPlayer from './components/VideoPlayer'
import Home from './pages/Home'
import Channels from './pages/Channels'
import Favorites from './pages/Favorites'
import { useChannels } from './hooks/useChannels'
import { useFavorites } from './hooks/useFavorites'
import { useRecent } from './hooks/useRecent'
import { useDebounced } from './hooks/useDebounced'

const fromHash = (): Page => (location.hash.includes('channels') ? 'channels' : location.hash.includes('favorites') ? 'favorites' : 'home')

function usePage(): [Page, (p: Page) => void] {
  const [page, set] = useState<Page>(fromHash)
  useEffect(() => {
    const on = () => { set(fromHash()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return [page, (p) => { location.hash = p === 'home' ? '/' : `/${p}` }]
}

export default function App() {
  const [page, navigate] = usePage()
  const { channels, status, error, savedAt, load, facets } = useChannels()
  const { favorites, isFav, toggle } = useFavorites()
  const { recent, push } = useRecent()
  const [query, setQuery] = useState('')
  const dq = useDebounced(query, 80)
  const [current, setCurrent] = useState<Channel | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const notify = useCallback((text: string, kind: ToastItem['kind'] = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.slice(-2), { id, text, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])

  const doLoad = useCallback(async (force = false) => {
    const r = await load(force)
    if (r.ok) notify(force ? `Lista atualizada: ${r.count.toLocaleString('pt-PT')} canais` : `${r.count.toLocaleString('pt-PT')} canais carregados`, 'ok')
    else notify(r.error, 'err')
  }, [load, notify])

  const play = useCallback((c: Channel) => { setCurrent(c); push(c) }, [push])
  const onToggleFav = useCallback((c: Channel) => {
    notify(toggle(c) ? `${c.name} adicionado aos favoritos` : `${c.name} removido dos favoritos`)
  }, [toggle, notify])
  const onQuery = (v: string) => { setQuery(v); if (v && page !== 'channels') navigate('channels') }
  const close = useCallback(() => setCurrent(null), [])

  const shared = { isFav, onPlay: play, onToggleFav }
  return (
    <div className="min-h-screen">
      <Navbar page={page} onNavigate={navigate} query={query} onQuery={onQuery} favCount={favorites.length} />
      <main key={page} className="page-in mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 md:pb-12">
        {page === 'home' && <Home channels={channels} status={status} recent={recent} onLoad={() => doLoad()} onOpenAll={() => navigate('channels')} {...shared} />}
        {page === 'channels' && <Channels channels={channels} status={status} error={error} savedAt={savedAt} query={dq} facets={facets} onLoad={() => doLoad()} onRefresh={() => doLoad(true)} {...shared} />}
        {page === 'favorites' && <Favorites favorites={favorites} onBrowse={() => navigate('channels')} {...shared} />}
      </main>
      {current && <VideoPlayer channel={current} favorite={isFav(current.id)} onToggleFav={onToggleFav} onClose={close} />}
      <Toasts items={toasts} />
    </div>
  )
}

import { Heart } from 'lucide-react'
import type { Channel } from '../types/channel'
import ChannelGrid from '../components/ChannelGrid'

interface Props { favorites: Channel[]; isFav: (id: string) => boolean; onPlay: (c: Channel) => void; onToggleFav: (c: Channel) => void; onBrowse: () => void }

export default function Favorites({ favorites, onBrowse, ...rest }: Props) {
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-extrabold">Favoritos</h1>
      <ChannelGrid channels={favorites} {...rest} empty={
        <div className="flex flex-col items-center gap-3 py-24 text-center text-zinc-400">
          <Heart className="size-10" aria-hidden />
          <p className="text-lg font-medium text-zinc-200">Ainda não tens favoritos</p>
          <p className="text-sm">Toca no coração de um canal para o guardares aqui.</p>
          <button onClick={onBrowse} className="mt-2 rounded-lg bg-jaca px-5 py-2 text-sm font-semibold text-ink hover:bg-jaca-dark">Todos os Canais</button>
        </div>
      } />
    </div>
  )
}

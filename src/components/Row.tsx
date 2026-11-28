import type { Channel } from '../types/channel'
import ChannelCard from './ChannelCard'

interface Props { title: string; channels: Channel[]; isFav: (id: string) => boolean; onPlay: (c: Channel) => void; onToggleFav: (c: Channel) => void }

/** Linha horizontal com scroll (secções da página inicial). */
export default function Row({ title, channels, isFav, onPlay, onToggleFav }: Props) {
  if (!channels.length) return null
  return (
    <section className="mt-10" aria-label={title}>
      <h2 className="mb-3 font-display text-xl font-bold">{title}</h2>
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        {channels.map((c) => (
          <div key={c.id} className="h-[232px] w-[190px] shrink-0">
            <ChannelCard channel={c} favorite={isFav(c.id)} onPlay={onPlay} onToggleFav={onToggleFav} />
          </div>
        ))}
      </div>
    </section>
  )
}

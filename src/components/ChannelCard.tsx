import { memo, useState } from 'react'
import { Heart, Play, Tv } from 'lucide-react'
import type { Channel } from '../types/channel'
import { countryName, flag, groupLabel } from '../utils/labels'

interface Props { channel: Channel; favorite: boolean; onPlay: (c: Channel) => void; onToggleFav: (c: Channel) => void }

function ChannelCard({ channel: c, favorite, onPlay, onToggleFav }: Props) {
  const [broken, setBroken] = useState(false)
  const meta = [c.groups[0] && groupLabel(c.groups[0]), c.country && `${flag(c.country)} ${countryName(c.country)}`].filter(Boolean).join('  ')
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-panel transition duration-200 hover:-translate-y-0.5 hover:border-jaca/50 hover:shadow-lg hover:shadow-black/40">
      <div className="relative h-28 shrink-0 bg-zinc-100">
        <button onClick={() => onPlay(c)} aria-label={`Reproduzir ${c.name}`} className="flex size-full items-center justify-center p-4">
          {c.logo && !broken ? (
            <img src={c.logo} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="max-h-full max-w-full object-contain" />
          ) : (
            <Tv className="size-10 text-zinc-400" aria-hidden />
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
            <Play className="size-9 fill-jaca text-jaca" aria-hidden />
          </span>
        </button>
        <button onClick={() => onToggleFav(c)} aria-pressed={favorite} aria-label={favorite ? `Remover ${c.name} dos favoritos` : `Adicionar ${c.name} aos favoritos`}
          className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white transition hover:bg-black/80">
          <Heart className={`size-4 ${favorite ? 'fill-jaca text-jaca' : ''}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-1 text-sm font-semibold" title={c.name}>{c.name}</h3>
        <p className="line-clamp-1 min-h-4 text-xs text-zinc-500">{meta}</p>
        <button onClick={() => onPlay(c)} className="mt-auto flex items-center justify-center gap-1.5 rounded-lg bg-jaca py-1.5 text-sm font-semibold text-ink transition hover:bg-jaca-dark">
          <Play className="size-3.5 fill-current" aria-hidden /> Reproduzir
        </button>
      </div>
    </article>
  )
}
export default memo(ChannelCard)

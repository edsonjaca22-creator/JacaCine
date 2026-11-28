import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SearchX } from 'lucide-react'
import type { Channel } from '../types/channel'
import ChannelCard from './ChannelCard'

const MIN_W = 190, GAP = 16, ROW_H = 232, OVERSCAN = 2

interface Props {
  channels: Channel[]
  isFav: (id: string) => boolean
  onPlay: (c: Channel) => void
  onToggleFav: (c: Channel) => void
  empty?: React.ReactNode
}

/** Grelha virtualizada: só renderiza as linhas visíveis (+ margem), usando o scroll da janela. */
export default function ChannelGrid({ channels, isFav, onPlay, onToggleFav, empty }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [view, setView] = useState({ top: 0, h: 800 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el); setWidth(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setView({ top: ref.current?.getBoundingClientRect().top ?? 0, h: window.innerHeight }))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [channels])

  if (!channels.length) {
    return <>{empty ?? (
      <div className="flex flex-col items-center gap-3 py-24 text-center text-zinc-400">
        <SearchX className="size-10" aria-hidden />
        <p className="text-lg font-medium text-zinc-200">Nenhum canal encontrado</p>
        <p className="text-sm">Experimenta outro nome, categoria ou país.</p>
      </div>
    )}</>
  }

  const cols = Math.max(1, Math.floor((width + GAP) / (MIN_W + GAP)))
  const cardW = cols > 0 && width ? (width - GAP * (cols - 1)) / cols : MIN_W
  const rows = Math.ceil(channels.length / cols)
  const step = ROW_H + GAP
  const first = Math.max(0, Math.floor(-view.top / step) - OVERSCAN)
  const last = Math.min(rows - 1, Math.ceil((view.h - view.top) / step) + OVERSCAN)

  const cells: React.ReactNode[] = []
  for (let r = first; r <= last; r++) {
    for (let k = 0; k < cols; k++) {
      const c = channels[r * cols + k]
      if (!c) break
      cells.push(
        <div key={c.id} style={{ position: 'absolute', top: r * step, left: k * (cardW + GAP), width: cardW, height: ROW_H }}>
          <ChannelCard channel={c} favorite={isFav(c.id)} onPlay={onPlay} onToggleFav={onToggleFav} />
        </div>,
      )
    }
  }
  return <div ref={ref} style={{ position: 'relative', height: rows * step - GAP }}>{cells}</div>
}

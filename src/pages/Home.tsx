import { useMemo } from 'react'
import { Loader2, Radio } from 'lucide-react'
import type { Channel, Status } from '../types/channel'
import Row from '../components/Row'

interface Props {
  channels: Channel[]; status: Status; recent: Channel[]
  onLoad: () => void; onOpenAll: () => void
  isFav: (id: string) => boolean; onPlay: (c: Channel) => void; onToggleFav: (c: Channel) => void
}
const FEATURED_GROUPS = ['News', 'Sports', 'Entertainment', 'Movies', 'Music', 'Kids', 'Documentary']

export default function Home({ channels, status, recent, onLoad, onOpenAll, ...rest }: Props) {
  // Destaques: canais reais da lista, com logótipo, repartidos pelas categorias principais.
  const featured = useMemo(() => {
    const out: Channel[] = [], used = new Set<string>()
    for (const g of FEATURED_GROUPS) {
      let n = 0
      for (const c of channels) {
        if (c.logo && c.groups.includes(g) && !used.has(c.id)) { out.push(c); used.add(c.id); if (++n === 3) break }
      }
    }
    return out
  }, [channels])

  const loading = status === 'loading'
  return (
    <div>
      <section className="rounded-3xl border border-line bg-gradient-to-br from-zinc-900 via-panel to-ink px-6 py-12 sm:px-12 sm:py-16">
        <p className="mb-4 inline-flex items-center gap-2 text-sm text-zinc-400"><Radio className="size-4 text-jaca" aria-hidden /> Televisão ao vivo</p>
        <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">A tua televisão, num só lugar.</h1>
        <p className="mt-5 max-w-xl text-zinc-400">Canais públicos de todo o mundo, organizados por categoria e país. Pesquisa, guarda os teus favoritos e começa a ver.</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {channels.length ? (
            <button onClick={onOpenAll} className="rounded-xl bg-jaca px-6 py-3 font-semibold text-ink transition hover:bg-jaca-dark">Todos os Canais</button>
          ) : (
            <button onClick={onLoad} disabled={loading} className="flex items-center gap-2 rounded-xl bg-jaca px-6 py-3 font-semibold text-ink transition hover:bg-jaca-dark disabled:opacity-70">
              {loading && <Loader2 className="size-4 animate-spin" aria-hidden />} {loading ? 'A carregar canais...' : 'Carregar Canais'}
            </button>
          )}
          {channels.length > 0 && <span className="text-sm text-zinc-400">{channels.length.toLocaleString('pt-PT')} canais disponíveis</span>}
        </div>
      </section>

      <Row title="Vistos recentemente" channels={recent} {...rest} />
      <Row title="Em destaque" channels={featured} {...rest} />
    </div>
  )
}

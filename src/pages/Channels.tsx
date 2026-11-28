import { useMemo, useState } from 'react'
import { AlertCircle, Download, Loader2, RefreshCw } from 'lucide-react'
import type { Channel, Status } from '../types/channel'
import ChannelGrid from '../components/ChannelGrid'
import LoadingSkeleton from '../components/LoadingSkeleton'
import { searchChannels } from '../services/searchService'
import { countryName, flag, groupLabel } from '../utils/labels'

interface Props {
  channels: Channel[]; status: Status; error: string | null; savedAt: number | null; query: string
  facets: { groups: [string, number][]; countries: [string, number][] }
  onLoad: () => void; onRefresh: () => void
  isFav: (id: string) => boolean; onPlay: (c: Channel) => void; onToggleFav: (c: Channel) => void
}

export default function Channels({ channels, status, error, savedAt, query, facets, onLoad, onRefresh, ...rest }: Props) {
  const [group, setGroup] = useState('')
  const [country, setCountry] = useState('')
  const results = useMemo(() => searchChannels(channels, { query, group, country }), [channels, query, group, country])
  const countries = useMemo(
    () => [...facets.countries].sort((a, b) => countryName(a[0]).localeCompare(countryName(b[0]), 'pt')),
    [facets.countries],
  )
  const loading = status === 'loading'
  const filtered = Boolean(query || group || country)
  const chip = (on: boolean) => `shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition ${on ? 'border-jaca bg-jaca text-ink font-semibold' : 'border-line text-zinc-300 hover:border-zinc-500'}`

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Todos os Canais</h1>
          {status === 'ready' && (
            <p className="mt-1 text-sm text-zinc-400" role="status">
              {channels.length.toLocaleString('pt-PT')} canais carregados
              {filtered && ` · ${results.length.toLocaleString('pt-PT')} resultados`}
              {savedAt && ` · atualizado ${new Date(savedAt).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })}`}
            </p>
          )}
        </div>
        {status === 'ready' && (
          <button onClick={onRefresh} className="flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-sm hover:border-jaca/60">
            <RefreshCw className="size-4" aria-hidden /> Atualizar Lista
          </button>
        )}
        {loading && channels.length > 0 && <span className="flex items-center gap-2 text-sm text-zinc-400"><Loader2 className="size-4 animate-spin" /> A carregar canais...</span>}
      </div>

      {status === 'idle' && (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <p className="max-w-sm text-zinc-400">Carrega a lista de canais públicos para começares a ver.</p>
          <button onClick={onLoad} className="flex items-center gap-2 rounded-xl bg-jaca px-6 py-3 font-semibold text-ink hover:bg-jaca-dark"><Download className="size-4" aria-hidden /> Carregar Canais</button>
        </div>
      )}

      {status === 'loading' && !channels.length && (
        <div><p className="mb-4 flex items-center gap-2 text-zinc-300" role="status"><Loader2 className="size-4 animate-spin text-jaca" aria-hidden /> A carregar canais...</p><LoadingSkeleton /></div>
      )}

      {status === 'error' && (
        <div className="flex flex-col items-center gap-4 py-24 text-center" role="alert">
          <AlertCircle className="size-10 text-red-400" aria-hidden />
          <p className="max-w-md text-zinc-300">{error}</p>
          <button onClick={onLoad} className="rounded-xl bg-jaca px-6 py-3 font-semibold text-ink hover:bg-jaca-dark">Carregar Canais</button>
        </div>
      )}

      {channels.length > 0 && (
        <>
          <div className="mb-5 flex items-center gap-3">
            <div className="no-scrollbar -mx-4 flex flex-1 gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Categorias">
              <button className={chip(!group)} onClick={() => setGroup('')} aria-pressed={!group}>Todos</button>
              {facets.groups.map(([g, n]) => (
                <button key={g} className={chip(group === g)} onClick={() => setGroup(group === g ? '' : g)} aria-pressed={group === g}>
                  {groupLabel(g)} <span className="opacity-60">{n}</span>
                </button>
              ))}
            </div>
            {countries.length > 0 && (
              <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="País"
                className="h-9 max-w-[9rem] shrink-0 rounded-lg border border-line bg-panel px-2 text-sm sm:max-w-[13rem]">
                <option value="">Todos os países</option>
                {countries.map(([c, n]) => <option key={c} value={c}>{flag(c)} {countryName(c)} ({n})</option>)}
              </select>
            )}
          </div>
          <ChannelGrid channels={results} {...rest} />
        </>
      )}
    </div>
  )
}

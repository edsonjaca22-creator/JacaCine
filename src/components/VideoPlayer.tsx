import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import { AlertTriangle, Heart, Loader2, Maximize, Pause, Play, RotateCcw, Tv, Volume2, VolumeX, X } from 'lucide-react'
import type { Channel } from '../types/channel'
import { groupLabel } from '../utils/labels'

type PState = 'loading' | 'playing' | 'paused' | 'error'
interface Props { channel: Channel; favorite: boolean; onToggleFav: (c: Channel) => void; onClose: () => void }
type FsVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

export default function VideoPlayer({ channel, favorite, onToggleFav, onClose }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<PState>('loading')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const [logoOk, setLogoOk] = useState(true)

  useEffect(() => {
    const v = video.current
    if (!v) return
    let hls: Hls | null = null
    let closed = false
    let recovered = false
    setState('loading'); setError('')

    const timer = setTimeout(() => fail('O canal demorou demasiado a responder. Pode estar offline ou restrito na tua região.'), 25000)
    function fail(msg: string) {
      if (closed) return
      clearTimeout(timer); hls?.destroy(); hls = null; v!.pause()
      setError(msg); setState('error')
    }
    const onPlaying = () => { clearTimeout(timer); setState('playing') }
    const onWaiting = () => setState((s) => (s === 'error' ? s : 'loading'))
    const onPause = () => setState((s) => (s === 'playing' ? 'paused' : s))
    const onErr = () => fail('Este canal não pôde ser reproduzido (offline, restrito ou formato incompatível).')
    v.addEventListener('playing', onPlaying); v.addEventListener('waiting', onWaiting)
    v.addEventListener('pause', onPause); v.addEventListener('error', onErr)

    const url = channel.url
    if (location.protocol === 'https:' && url.startsWith('http:')) {
      fail('Este canal usa uma ligação HTTP não segura e o navegador bloqueia-a numa página HTTPS.')
    } else {
      if (/\.m3u8/i.test(url) && Hls.isSupported()) {
        hls = new Hls({ manifestLoadingMaxRetry: 1, levelLoadingMaxRetry: 1, fragLoadingMaxRetry: 2 })
        hls.on(Hls.Events.ERROR, (_e, d) => {
          if (!d.fatal) return
          if (d.type === Hls.ErrorTypes.MEDIA_ERROR && !recovered) { recovered = true; hls?.recoverMediaError(); return }
          fail(d.type === Hls.ErrorTypes.NETWORK_ERROR
            ? 'Não foi possível ligar ao canal. Pode estar offline, bloqueado por região ou sem permissão de acesso (CORS).'
            : 'O formato deste canal não é compatível com o navegador.')
        })
        hls.loadSource(url); hls.attachMedia(v)
      } else {
        v.src = url // Safari/iOS: HLS nativo; outros formatos diretos
      }
      v.play().catch((e: unknown) => {
        if (e instanceof DOMException && e.name === 'NotAllowedError') { clearTimeout(timer); setState('paused') }
      })
    }
    return () => {
      closed = true; clearTimeout(timer)
      v.removeEventListener('playing', onPlaying); v.removeEventListener('waiting', onWaiting)
      v.removeEventListener('pause', onPause); v.removeEventListener('error', onErr)
      hls?.destroy(); v.removeAttribute('src'); v.load()
    }
  }, [channel.url, attempt])

  useEffect(() => { if (video.current) { video.current.volume = volume; video.current.muted = muted } }, [volume, muted])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.fullscreenElement) onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])

  const toggle = () => { const v = video.current; if (v && state !== 'error') (v.paused ? v.play().catch(() => {}) : v.pause()) }
  const fullscreen = () => {
    if (document.fullscreenElement) { void document.exitFullscreen(); return }
    if (wrap.current?.requestFullscreen) void wrap.current.requestFullscreen()
    else (video.current as FsVideo | null)?.webkitEnterFullscreen?.()
  }
  const btn = 'rounded-full p-2 text-zinc-200 transition hover:bg-white/10 hover:text-white'

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/90 p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={`A reproduzir ${channel.name}`}>
      <div ref={wrap} className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden bg-black sm:rounded-2xl sm:border sm:border-line">
        <div className="flex items-center gap-3 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-100">
            {channel.logo && logoOk
              ? <img src={channel.logo} alt="" referrerPolicy="no-referrer" onError={() => setLogoOk(false)} className="max-h-full max-w-full object-contain p-1" />
              : <Tv className="size-5 text-zinc-400" aria-hidden />}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg font-bold">{channel.name}</h2>
            <p className="truncate text-xs text-zinc-400">{channel.groups.map(groupLabel).join(', ')}</p>
          </div>
          <button onClick={() => onToggleFav(channel)} aria-pressed={favorite} aria-label={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'} className={btn}>
            <Heart className={`size-5 ${favorite ? 'fill-jaca text-jaca' : ''}`} />
          </button>
          <button onClick={onClose} aria-label="Fechar" className={btn}><X className="size-5" /></button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          <video ref={video} playsInline className="size-full" onClick={toggle} />
          {state === 'loading' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 text-sm text-zinc-300" role="status">
              <Loader2 className="size-9 animate-spin text-jaca" aria-hidden /> A carregar canal...
            </div>
          )}
          {state === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 p-6 text-center" role="alert">
              <AlertTriangle className="size-9 text-red-400" aria-hidden />
              <p className="max-w-md text-sm text-zinc-200">{error}</p>
              <button onClick={() => setAttempt((a) => a + 1)} className="flex items-center gap-2 rounded-lg bg-jaca px-4 py-2 text-sm font-semibold text-ink hover:bg-jaca-dark">
                <RotateCcw className="size-4" aria-hidden /> Tentar novamente
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <button onClick={toggle} disabled={state === 'error'} aria-label={state === 'playing' ? 'Pausar' : 'Reproduzir'} className={`${btn} disabled:opacity-40`}>
            {state === 'playing' ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
          <button onClick={() => setMuted((m) => !m)} aria-label={muted || volume === 0 ? 'Ativar som' : 'Silenciar'} className={btn}>
            {muted || volume === 0 ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
          <input type="range" min={0} max={1} step={0.02} value={muted ? 0 : volume} aria-label="Volume"
            onChange={(e) => { setVolume(+e.target.value); setMuted(false) }} className="w-24 accent-jaca" />
          <span className="ml-auto" />
          <button onClick={() => setAttempt((a) => a + 1)} aria-label="Recarregar canal" className={btn}><RotateCcw className="size-5" /></button>
          <button onClick={fullscreen} aria-label="Ecrã inteiro" className={btn}><Maximize className="size-5" /></button>
        </div>
      </div>
    </div>
  )
}

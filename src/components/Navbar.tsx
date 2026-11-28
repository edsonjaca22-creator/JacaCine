import { Heart, Home, Tv } from 'lucide-react'
import SearchBar from './SearchBar'

export type Page = 'home' | 'channels' | 'favorites'
const ITEMS: { id: Page; label: string; Icon: typeof Home }[] = [
  { id: 'home', label: 'Início', Icon: Home },
  { id: 'channels', label: 'Todos os Canais', Icon: Tv },
  { id: 'favorites', label: 'Favoritos', Icon: Heart },
]

function Logo() {
  return (
    <a href="#/" className="flex items-center gap-2.5" aria-label="JacaCine — Início">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#f2b632" />
        <path d="M12 9l12 7-12 7z" fill="#09090b" />
      </svg>
      <span className="font-display text-xl font-extrabold tracking-tight">JacaCine</span>
    </a>
  )
}

interface Props { page: Page; onNavigate: (p: Page) => void; query: string; onQuery: (v: string) => void; favCount: number }

export default function Navbar({ page, onNavigate, query, onQuery, favCount }: Props) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/5 bg-ink/85 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {ITEMS.map(({ id, label }) => (
              <button key={id} onClick={() => onNavigate(id)} aria-current={page === id ? 'page' : undefined}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${page === id ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'}`}>
                {label}
                {id === 'favorites' && favCount > 0 && <span className="ml-1.5 text-jaca">{favCount}</span>}
              </button>
            ))}
          </nav>
          <SearchBar value={query} onChange={onQuery} className="ml-auto hidden w-full max-w-sm sm:block" />
        </div>
        <div className="px-4 pb-3 sm:hidden"><SearchBar value={query} onChange={onQuery} /></div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-white/10 bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Navegação móvel">
        {ITEMS.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => onNavigate(id)} aria-current={page === id ? 'page' : undefined}
            className={`flex flex-col items-center gap-1 py-2.5 text-xs ${page === id ? 'text-jaca' : 'text-zinc-400'}`}>
            <Icon className="size-5" aria-hidden />
            {label}
          </button>
        ))}
      </nav>
    </>
  )
}

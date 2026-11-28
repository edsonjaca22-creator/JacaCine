import { Search, X } from 'lucide-react'

interface Props { value: string; onChange: (v: string) => void; className?: string }

export default function SearchBar({ value, onChange, className = '' }: Props) {
  return (
    <div className={`relative ${className}`} role="search">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden />
      <input
        type="text" inputMode="search" autoComplete="off" spellCheck={false}
        value={value} onChange={(e) => onChange(e.target.value)}
        placeholder="Pesquisar canais" aria-label="Pesquisar canais"
        className="h-10 w-full rounded-full border border-white/10 bg-white/5 pl-10 pr-9 text-sm placeholder:text-zinc-500 outline-none transition focus:border-jaca/60 focus:bg-white/10"
      />
      {value && (
        <button onClick={() => onChange('')} aria-label="Limpar pesquisa"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:text-white">
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

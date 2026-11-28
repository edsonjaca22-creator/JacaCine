import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

export interface ToastItem { id: number; text: string; kind: 'ok' | 'err' | 'info' }
const ICON = { ok: CheckCircle2, err: AlertCircle, info: Info }
const COLOR = { ok: 'text-emerald-400', err: 'text-red-400', info: 'text-jaca' }

export default function Toasts({ items }: { items: ToastItem[] }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
      {items.map((t) => {
        const Icon = ICON[t.kind]
        return (
          <div key={t.id} className="toast-in pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm shadow-xl">
            <Icon className={`mt-0.5 size-4 shrink-0 ${COLOR[t.kind]}`} aria-hidden /> <span>{t.text}</span>
          </div>
        )
      })}
    </div>
  )
}

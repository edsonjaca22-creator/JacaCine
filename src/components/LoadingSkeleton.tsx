export default function LoadingSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-[232px] animate-pulse overflow-hidden rounded-xl border border-line bg-panel">
          <div className="h-28 bg-white/5" />
          <div className="space-y-2 p-3"><div className="h-3.5 w-3/4 rounded bg-white/10" /><div className="h-3 w-1/2 rounded bg-white/5" /><div className="mt-5 h-8 rounded-lg bg-white/10" /></div>
        </div>
      ))}
    </div>
  )
}

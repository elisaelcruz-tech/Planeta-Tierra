'use client'

import type { Selection } from '@/lib/geo'

const KIND_LABEL: Record<Selection['kind'], string> = {
  continent: 'Continente',
  ocean: 'Océano',
  country: 'País',
}

function formatCoord(value: number, positive: string, negative: string) {
  const dir = value >= 0 ? positive : negative
  return `${Math.abs(value).toFixed(1)}° ${dir}`
}

export function InfoPanel({ selection }: { selection: Selection }) {
  const isOcean = selection.kind === 'ocean'
  const accent = isOcean ? 'var(--ocean)' : 'var(--land)'

  return (
    <div
      key={`${selection.title}-${selection.detail ?? ''}`}
      className="animate-fade-up w-full max-w-sm rounded-2xl border border-border-soft bg-panel p-5 shadow-2xl shadow-black/50 backdrop-blur-xl"
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
        />
        <span
          className="font-mono text-xs uppercase tracking-[0.18em]"
          style={{ color: accent }}
        >
          {KIND_LABEL[selection.kind]}
        </span>
      </div>

      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance">
        {selection.title}
      </h2>
      {selection.detail && (
        <p className="mt-0.5 text-sm text-muted">{selection.detail}</p>
      )}

      <p className="mt-3 text-sm leading-relaxed text-foreground/85 text-pretty">
        {selection.description}
      </p>

      <div className="mt-4 flex items-center gap-4 border-t border-border-soft pt-3 font-mono text-xs text-muted">
        <span>{formatCoord(selection.lat, 'N', 'S')}</span>
        <span className="h-3 w-px bg-border-soft" />
        <span>{formatCoord(selection.lon, 'E', 'O')}</span>
      </div>
    </div>
  )
}

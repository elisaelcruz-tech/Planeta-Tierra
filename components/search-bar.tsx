'use client'

import { useMemo, useRef, useState } from 'react'
import { normalize, type Searchable } from '@/lib/locations'

interface SearchBarProps {
  items: Searchable[]
  onSelect: (item: Searchable) => void
}

function KindDot({ kind }: { kind: Searchable['kind'] }) {
  const color = kind === 'ocean' ? 'var(--ocean)' : 'var(--land)'
  return (
    <span
      aria-hidden
      className="h-2 w-2 shrink-0 rounded-full"
      style={{ backgroundColor: color }}
    />
  )
}

const KIND_LABEL: Record<Searchable['kind'], string> = {
  continent: 'Continente',
  ocean: 'Océano',
  country: 'País',
}

export function SearchBar({ items, onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const results = useMemo(() => {
    const q = normalize(query)
    if (!q) return []
    const scored = items
      .map((item) => {
        const title = normalize(item.title)
        const inTitle = title.includes(q)
        const inKw = item.keywords.some((k) => normalize(k).includes(q))
        const inDetail = item.detail ? normalize(item.detail).includes(q) : false
        if (!inTitle && !inKw && !inDetail) return null
        // rank: prefix match on title first
        const rank = title.startsWith(q) ? 0 : inTitle ? 1 : inKw ? 2 : 3
        return { item, rank }
      })
      .filter((x): x is { item: Searchable; rank: number } => x !== null)
      .sort((a, b) => a.rank - b.rank || a.item.title.localeCompare(b.item.title))
    return scored.slice(0, 8).map((s) => s.item)
  }, [items, query])

  const choose = (item: Searchable) => {
    onSelect(item)
    setQuery(item.title)
    setOpen(false)
    inputRef.current?.blur()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    if (!open || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(results[active] ?? results[0])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2.5 rounded-2xl border border-border-soft bg-panel px-4 py-3 shadow-lg shadow-black/30 backdrop-blur-xl transition-colors focus-within:border-ocean/60">
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="h-4.5 w-4.5 shrink-0 text-muted"
          style={{ width: 18, height: 18 }}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.2-3.2" />
        </svg>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          placeholder="Busca un continente, océano o país…"
          aria-label="Buscar en el planeta"
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted/70 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={() => {
              setQuery('')
              setOpen(false)
              inputRef.current?.focus()
            }}
            className="shrink-0 rounded-full p-0.5 text-muted transition-colors hover:text-foreground"
          >
            <svg viewBox="0 0 24 24" style={{ width: 16, height: 16 }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <ul className="thin-scroll absolute z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-2xl border border-border-soft bg-panel p-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl">
          {results.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(item)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  i === active ? 'bg-white/8' : 'hover:bg-white/5'
                }`}
              >
                <KindDot kind={item.kind} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm text-foreground">{item.title}</span>
                  <span className="truncate text-xs text-muted">
                    {KIND_LABEL[item.kind]}
                    {item.detail ? ` · ${item.detail}` : ''}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

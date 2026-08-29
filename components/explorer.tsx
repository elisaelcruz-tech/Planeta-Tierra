'use client'

import { useCallback, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import type * as THREE from 'three'
import {
  continentDescription,
  findCountry,
  oceanAt,
  pointToLatLon,
  type GeoData,
  type Selection,
} from '@/lib/geo'
import { CONTINENTS, OCEANS, type Searchable } from '@/lib/locations'
import { SearchBar } from './search-bar'
import { InfoPanel } from './info-panel'
import type { FocusTarget } from './scene'

const Scene = dynamic(() => import('./scene').then((m) => m.Scene), {
  ssr: false,
})

const LAND_COLOR = '#e0a458'
const OCEAN_COLOR = '#3fb6d3'

export function Explorer({ data }: { data: GeoData }) {
  const [selection, setSelection] = useState<Selection | null>(null)
  const [focus, setFocus] = useState<FocusTarget | null>(null)

  // Build the combined searchable index: continents, oceans and every country.
  const items = useMemo<Searchable[]>(() => {
    const countries: Searchable[] = data.features
      .filter((f) => f.properties.continent_es !== 'Mar abierto')
      .map((f) => ({
        id: `country-${f.properties.name}`,
        kind: 'country' as const,
        title: f.properties.name_es,
        detail: f.properties.continent_es,
        description: `${f.properties.name_es} se encuentra en ${f.properties.continent_es}.`,
        lat: f.properties.label_y,
        lon: f.properties.label_x,
        keywords: [f.properties.name, f.properties.name_es],
      }))
      .sort((a, b) => a.title.localeCompare(b.title))
    return [...CONTINENTS, ...OCEANS, ...countries]
  }, [data])

  const handlePick = useCallback(
    (point: THREE.Vector3) => {
      const { lat, lon } = pointToLatLon(point)
      const country = findCountry(lon, lat, data)
      if (country && country.properties.continent_es !== 'Mar abierto') {
        const continent = country.properties.continent_es
        setSelection({
          kind: 'continent',
          title: continent,
          detail: country.properties.name_es,
          description: continentDescription(continent),
          lat,
          lon,
        })
      } else {
        const ocean = oceanAt(lat, lon)
        setSelection({
          kind: 'ocean',
          title: ocean.title,
          description: ocean.description,
          lat,
          lon,
        })
      }
    },
    [data]
  )

  const handleSearch = useCallback((item: Searchable) => {
    setSelection({
      kind: item.kind,
      title: item.title,
      detail: item.kind === 'country' ? item.detail : undefined,
      description: item.description,
      lat: item.lat,
      lon: item.lon,
    })
    setFocus({ lat: item.lat, lon: item.lon, nonce: Date.now() })
  }, [])

  const marker = selection
    ? {
        lat: selection.lat,
        lon: selection.lon,
        color: selection.kind === 'ocean' ? OCEAN_COLOR : LAND_COLOR,
      }
    : null

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-background">
      <div className="absolute inset-0">
        <Scene onPick={handlePick} marker={marker} focus={focus} />
      </div>

      {/* Top bar: title + search */}
      <div className="pointer-events-none absolute inset-x-0 top-0 p-4 md:p-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <header className="max-w-md">
            <h1 className="text-xl font-semibold tracking-tight text-balance md:text-2xl">
              Planeta Tierra
            </h1>
            <p className="mt-1 text-sm text-muted text-pretty">
              Toca el planeta para descubrir cada continente y océano.
            </p>
          </header>
          <div className="pointer-events-auto w-full md:w-80 lg:w-96">
            <SearchBar items={items} onSelect={handleSearch} />
          </div>
        </div>
      </div>

      {/* Bottom bar: info + legend */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 md:p-6">
        <div className="mx-auto flex max-w-6xl items-end justify-between gap-4">
          <div className="pointer-events-auto">
            {selection ? (
              <InfoPanel selection={selection} />
            ) : (
              <div className="animate-fade-up max-w-xs rounded-2xl border border-border-soft bg-panel p-4 text-sm text-muted shadow-lg shadow-black/30 backdrop-blur-xl">
                Arrastra para girar el globo. Toca cualquier punto para saber
                qué continente u océano es.
              </div>
            )}
          </div>

          <Legend />
        </div>
      </div>
    </main>
  )
}

function Legend() {
  return (
    <div className="pointer-events-none hidden shrink-0 flex-col gap-2 rounded-2xl border border-border-soft bg-panel px-4 py-3 text-xs shadow-lg shadow-black/30 backdrop-blur-xl sm:flex">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: LAND_COLOR }} />
        <span className="text-muted">Continentes y países</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: OCEAN_COLOR }} />
        <span className="text-muted">Océanos</span>
      </div>
    </div>
  )
}

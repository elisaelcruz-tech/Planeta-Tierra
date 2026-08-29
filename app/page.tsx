import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { Explorer } from '@/components/explorer'
import type { GeoData } from '@/lib/geo'

export default async function Page() {
  const file = path.join(
    process.cwd(),
    'public',
    'data',
    'countries.min.geojson'
  )
  const raw = await readFile(file, 'utf8')
  const data = JSON.parse(raw) as GeoData

  return <Explorer data={data} />
}

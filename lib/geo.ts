import booleanPointInPolygon from '@turf/boolean-point-in-polygon'
import * as THREE from 'three'

export const GLOBE_RADIUS = 2

export type SelectionKind = 'continent' | 'ocean' | 'country'

export interface Selection {
  kind: SelectionKind
  /** Localized (Spanish) display name of the main region (continent or ocean). */
  title: string
  /** Optional secondary detail, e.g. country name when clicking on land. */
  detail?: string
  description: string
  lat: number
  lon: number
}

/** Longitude offset (degrees) to align raycast hits with the equirectangular texture. */
export const LON_OFFSET = 0

/**
 * Convert a point on the globe surface (local space, globe centered at origin)
 * into geographic latitude/longitude in degrees.
 */
export function pointToLatLon(point: THREE.Vector3): { lat: number; lon: number } {
  const n = point.clone().normalize()
  const lat = Math.asin(THREE.MathUtils.clamp(n.y, -1, 1)) * (180 / Math.PI)
  // phi in [0, 2π): matches THREE.SphereGeometry parameterization
  let phi = Math.atan2(n.z, -n.x)
  if (phi < 0) phi += Math.PI * 2
  let lon = (phi * 180) / Math.PI - 180 + LON_OFFSET
  // normalize to [-180, 180]
  lon = ((((lon + 180) % 360) + 360) % 360) - 180
  return { lat, lon }
}

/**
 * Convert geographic coordinates back into a unit direction vector on the globe,
 * matching pointToLatLon so cameras/markers line up with the texture.
 */
export function latLonToVector3(lat: number, lon: number, radius = GLOBE_RADIUS): THREE.Vector3 {
  const latRad = (lat * Math.PI) / 180
  const phi = (((lon - LON_OFFSET + 180) * Math.PI) / 180)
  const sinTheta = Math.cos(latRad)
  const x = -Math.cos(phi) * sinTheta
  const y = Math.sin(latRad)
  const z = Math.sin(phi) * sinTheta
  return new THREE.Vector3(x, y, z).multiplyScalar(radius)
}

export interface CountryFeature {
  type: 'Feature'
  properties: {
    name: string
    name_es: string
    continent: string
    continent_es: string
    label_x: number
    label_y: number
  }
  geometry: {
    type: 'Polygon' | 'MultiPolygon'
    coordinates: number[][][] | number[][][][]
  }
}

export interface GeoData {
  type: 'FeatureCollection'
  features: CountryFeature[]
}

/** Find which country polygon (if any) contains the given lon/lat. */
export function findCountry(
  lon: number,
  lat: number,
  data: GeoData
): CountryFeature | null {
  const pt: [number, number] = [lon, lat]
  for (const feature of data.features) {
    try {
      if (booleanPointInPolygon(pt, feature as any)) {
        return feature
      }
    } catch {
      // ignore malformed geometry
    }
  }
  return null
}

export interface OceanInfo {
  id: string
  title: string
  description: string
}

/** Classify an open-water point into one of the major oceans by lat/lon. */
export function oceanAt(lat: number, lon: number): OceanInfo {
  if (lat >= 66) {
    return {
      id: 'arctic',
      title: 'Océano Ártico',
      description:
        'El océano más pequeño y frío, cubierto de hielo marino alrededor del Polo Norte.',
    }
  }
  if (lat <= -60) {
    return {
      id: 'southern',
      title: 'Océano Antártico',
      description:
        'Rodea por completo la Antártida y conecta los océanos Atlántico, Pacífico e Índico.',
    }
  }
  // Indian Ocean: between Africa and Australia
  if (lon >= 20 && lon <= 147 && lat < 30) {
    return {
      id: 'indian',
      title: 'Océano Índico',
      description:
        'El tercer océano más grande, entre África, Asia y Oceanía. El más cálido del planeta.',
    }
  }
  // Atlantic Ocean
  if (lon > -70 && lon < 20) {
    return {
      id: 'atlantic',
      title: 'Océano Atlántico',
      description:
        'Separa América de Europa y África. Alberga la dorsal mesoatlántica, una gran cadena volcánica submarina.',
    }
  }
  // Everything else wraps into the Pacific (lon >= 147 or lon <= -70)
  return {
    id: 'pacific',
    title: 'Océano Pacífico',
    description:
      'El océano más grande y profundo de la Tierra. Contiene la fosa de las Marianas, el punto más hondo conocido.',
  }
}

const CONTINENT_DESCRIPTIONS: Record<string, string> = {
  'América del Norte':
    'Tercer continente más extenso, desde el Ártico canadiense hasta el istmo de Panamá.',
  'América del Sur':
    'Hogar de la selva amazónica y de la cordillera de los Andes, la más larga del mundo.',
  Europa:
    'Un continente pequeño pero densamente poblado, cuna de numerosas culturas e historia.',
  África:
    'El segundo continente más grande, con el desierto del Sáhara y una enorme biodiversidad.',
  Asia: 'El continente más grande y poblado, con las montañas más altas del planeta.',
  Oceanía:
    'Formado por Australia y miles de islas del Pacífico, el continente más pequeño.',
  Antártida:
    'El continente helado del sur, el más frío, seco y ventoso de la Tierra.',
}

export function continentDescription(nameEs: string): string {
  return (
    CONTINENT_DESCRIPTIONS[nameEs] ??
    'Una de las grandes masas continentales de la Tierra.'
  )
}

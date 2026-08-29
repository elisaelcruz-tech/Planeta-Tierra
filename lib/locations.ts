import type { SelectionKind } from './geo'

export interface Searchable {
  id: string
  kind: SelectionKind
  title: string
  detail?: string
  description: string
  lat: number
  lon: number
  /** extra terms to match against (accent-insensitive search). */
  keywords: string[]
}

export const CONTINENTS: Searchable[] = [
  {
    id: 'c-na',
    kind: 'continent',
    title: 'América del Norte',
    description:
      'Tercer continente más extenso, desde el Ártico canadiense hasta el istmo de Panamá.',
    lat: 45,
    lon: -100,
    keywords: ['north america', 'norteamerica', 'america del norte'],
  },
  {
    id: 'c-sa',
    kind: 'continent',
    title: 'América del Sur',
    description:
      'Hogar de la selva amazónica y de la cordillera de los Andes, la más larga del mundo.',
    lat: -15,
    lon: -60,
    keywords: ['south america', 'sudamerica', 'america del sur'],
  },
  {
    id: 'c-eu',
    kind: 'continent',
    title: 'Europa',
    description:
      'Un continente pequeño pero densamente poblado, cuna de numerosas culturas e historia.',
    lat: 52,
    lon: 15,
    keywords: ['europe'],
  },
  {
    id: 'c-af',
    kind: 'continent',
    title: 'África',
    description:
      'El segundo continente más grande, con el desierto del Sáhara y una enorme biodiversidad.',
    lat: 3,
    lon: 22,
    keywords: ['africa'],
  },
  {
    id: 'c-as',
    kind: 'continent',
    title: 'Asia',
    description:
      'El continente más grande y poblado, con las montañas más altas del planeta.',
    lat: 45,
    lon: 90,
    keywords: ['asia'],
  },
  {
    id: 'c-oc',
    kind: 'continent',
    title: 'Oceanía',
    description:
      'Formado por Australia y miles de islas del Pacífico, el continente más pequeño.',
    lat: -25,
    lon: 133,
    keywords: ['oceania', 'australia'],
  },
  {
    id: 'c-an',
    kind: 'continent',
    title: 'Antártida',
    description:
      'El continente helado del sur, el más frío, seco y ventoso de la Tierra.',
    lat: -82,
    lon: 0,
    keywords: ['antarctica', 'antartida'],
  },
]

export const OCEANS: Searchable[] = [
  {
    id: 'o-pacific',
    kind: 'ocean',
    title: 'Océano Pacífico',
    description:
      'El océano más grande y profundo de la Tierra. Contiene la fosa de las Marianas, el punto más hondo conocido.',
    lat: 0,
    lon: -160,
    keywords: ['pacific', 'pacifico'],
  },
  {
    id: 'o-atlantic',
    kind: 'ocean',
    title: 'Océano Atlántico',
    description:
      'Separa América de Europa y África. Alberga la dorsal mesoatlántica, una gran cadena volcánica submarina.',
    lat: 5,
    lon: -30,
    keywords: ['atlantic', 'atlantico'],
  },
  {
    id: 'o-indian',
    kind: 'ocean',
    title: 'Océano Índico',
    description:
      'El tercer océano más grande, entre África, Asia y Oceanía. El más cálido del planeta.',
    lat: -20,
    lon: 80,
    keywords: ['indian', 'indico'],
  },
  {
    id: 'o-arctic',
    kind: 'ocean',
    title: 'Océano Ártico',
    description:
      'El océano más pequeño y frío, cubierto de hielo marino alrededor del Polo Norte.',
    lat: 85,
    lon: 0,
    keywords: ['arctic', 'artico'],
  },
  {
    id: 'o-southern',
    kind: 'ocean',
    title: 'Océano Antártico',
    description:
      'Rodea por completo la Antártida y conecta los océanos Atlántico, Pacífico e Índico.',
    lat: -70,
    lon: 0,
    keywords: ['southern', 'antartico', 'austral'],
  },
]

/** Remove diacritics + lowercase for accent-insensitive matching. */
export function normalize(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Generates the deterministic synthetic wildlife dataset.
 *
 * The dataset is checked in and must not change between builds. `--check`
 * regenerates it in memory and exits non-zero if the committed file differs.
 *
 * Usage:
 *   node scripts/wildlife-data.mjs
 *   node scripts/wildlife-data.mjs --check
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT = path.join(ROOT, 'data/wildlife/dataset.json')
const SEED = 20260415
const DATASET_VERSION = '2026.1'

export const SPECIES = [
  {
    slug: 'canada-goose',
    name: 'Canada goose',
    scientificName: 'Branta canadensis',
    summary: 'Large grey-brown goose with a black neck and a white cheek patch. Common on lakes, rivers and grassland.',
    size: '76 to 110 cm',
    call: 'A deep honk, often in flight.'
  },
  {
    slug: 'snow-goose',
    name: 'Snow goose',
    scientificName: 'Anser caerulescens',
    summary: 'White goose with black wing tips. A dark colour form also occurs. Seen in large flocks on wetlands and farmland.',
    size: '66 to 84 cm',
    call: 'A high, nasal honk.'
  },
  {
    slug: 'barnacle-goose',
    name: 'Barnacle goose',
    scientificName: 'Branta leucopsis',
    summary: 'Small goose with a black breast, white face and barred flanks. Associated with coastal grassland and estuary edges.',
    size: '58 to 70 cm',
    call: 'A short, sharp bark.'
  },
  {
    slug: 'greylag-goose',
    name: 'Greylag goose',
    scientificName: 'Anser anser',
    summary: 'Large grey goose with an orange bill. The ancestor of most domestic geese. Found on wetlands and farmland.',
    size: '76 to 89 cm',
    call: 'A loud, reedy honk.'
  }
]

export const REGIONS = [
  {
    slug: 'northern-wetlands',
    name: 'Northern wetlands and upper river corridor',
    shortName: 'Northern wetlands',
    habitat: 'Wetland',
    bounds: { minLat: 54.1, maxLat: 55.4, minLon: -4.9, maxLon: -3.1 },
    map: { x: 180, y: 40, width: 260, height: 96 },
    summary: 'Lowland mires, shallow lochs and the upper river floodplain. The largest survey area.'
  },
  {
    slug: 'river-valley',
    name: 'River valley',
    shortName: 'River valley',
    habitat: 'River',
    bounds: { minLat: 52.4, maxLat: 53.6, minLon: -3.4, maxLon: -1.6 },
    map: { x: 260, y: 156, width: 190, height: 84 },
    summary: 'A slow river with gravel shoals, wet meadows and small reservoirs.'
  },
  {
    slug: 'coastal-marsh',
    name: 'Coastal marsh',
    shortName: 'Coastal marsh',
    habitat: 'Estuary',
    bounds: { minLat: 51.2, maxLat: 52.3, minLon: -4.6, maxLon: -2.4 },
    map: { x: 120, y: 196, width: 160, height: 90 },
    summary: 'Tidal creeks, saltmarsh and estuary sandbanks used by wintering flocks.'
  },
  {
    slug: 'urban-lakes',
    name: 'Urban lakes',
    shortName: 'Urban lakes',
    habitat: 'Lake',
    bounds: { minLat: 51.7, maxLat: 52.5, minLon: -2.2, maxLon: -0.4 },
    map: { x: 330, y: 250, width: 150, height: 74 },
    summary: 'Park lakes, canals and reservoirs with high public reporting rates.'
  },
  {
    slug: 'southern-grasslands',
    name: 'Southern grasslands',
    shortName: 'Southern grasslands',
    habitat: 'Grassland',
    bounds: { minLat: 50.2, maxLat: 51.4, minLon: -3.6, maxLon: -1.2 },
    map: { x: 290, y: 326, width: 210, height: 54 },
    summary: 'Improved pasture and wet grassland managed for wintering wildfowl.'
  }
]

export const HABITATS = ['Wetland', 'River', 'Estuary', 'Lake', 'Grassland']

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export const YEARS = [2024, 2025, 2026]

function mulberry32 (seed) {
  let value = seed >>> 0
  return function random () {
    value += 0x6D2B79F5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

const random = mulberry32(SEED)

function pick (items) {
  return items[Math.floor(random() * items.length)]
}

function integer (min, max) {
  return Math.floor(random() * (max - min + 1)) + min
}

function round (value, places = 4) {
  const factor = 10 ** places
  return Math.round(value * factor) / factor
}

function seasonalFactor (month) {
  // Spring migration peak, a summer low and a smaller autumn rise.
  const table = [0.55, 0.7, 1.15, 1.8, 1.45, 0.65, 0.4, 0.45, 0.75, 1.1, 1.25, 0.9]
  return table[month - 1]
}

function speciesFactor (slug) {
  return { 'canada-goose': 1, 'snow-goose': 0.55, 'barnacle-goose': 0.32, 'greylag-goose': 0.42 }[slug]
}

function regionFor (slug) {
  const weights = {
    'canada-goose': ['northern-wetlands', 'river-valley', 'urban-lakes', 'southern-grasslands', 'coastal-marsh'],
    'snow-goose': ['northern-wetlands', 'coastal-marsh', 'southern-grasslands', 'river-valley', 'urban-lakes'],
    'barnacle-goose': ['coastal-marsh', 'northern-wetlands', 'southern-grasslands', 'river-valley', 'urban-lakes'],
    'greylag-goose': ['river-valley', 'northern-wetlands', 'southern-grasslands', 'urban-lakes', 'coastal-marsh']
  }[slug]
  const index = Math.min(weights.length - 1, Math.floor(random() ** 1.7 * weights.length))
  return REGIONS.find((region) => region.slug === weights[index])
}

function observationDate (year, month) {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const day = integer(1, daysInMonth)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function buildObservations () {
  const observations = []
  let sequence = 0

  for (const year of YEARS) {
    for (let month = 1; month <= 12; month += 1) {
      for (const species of SPECIES) {
        // A controlled empty combination: Greylag goose was not surveyed in 2024.
        if (species.slug === 'greylag-goose' && year === 2024) continue

        const visits = year === 2026 && month === 4 && species.slug === 'canada-goose' ? 4 : integer(1, 3)

        for (let visit = 0; visit < visits; visit += 1) {
          sequence += 1
          const region = regionFor(species.slug)
          const base = 18 * seasonalFactor(month) * speciesFactor(species.slug) * (0.6 + random() * 1.5)
          let count = Math.max(0, Math.round(base))

          // Controlled edge cases, documented in the dataset notes.
          if (sequence % 37 === 0) count = 0
          if (sequence === 61) count = 480
          if (sequence % 53 === 0) count = null

          const status = count === null
            ? 'pending'
            : random() < 0.08 ? 'uncertain' : random() < 0.15 ? 'pending' : 'confirmed'

          observations.push({
            id: `SIGHTING-${String(sequence).padStart(4, '0')}`,
            species: species.name,
            speciesSlug: species.slug,
            date: observationDate(year, month),
            year,
            month,
            monthName: MONTH_NAMES[month - 1],
            count,
            region: region.name,
            regionSlug: region.slug,
            habitat: region.habitat,
            location: {
              latitude: round(region.bounds.minLat + random() * (region.bounds.maxLat - region.bounds.minLat)),
              longitude: round(region.bounds.minLon + random() * (region.bounds.maxLon - region.bounds.minLon))
            },
            verificationStatus: status,
            surveyMethod: pick(['Volunteer transect', 'Stationary count', 'Public report', 'Warden survey'])
          })
        }
      }
    }
  }

  return observations
}

function buildDataset () {
  const observations = buildObservations()
  return {
    schemaVersion: 'wildlife-observations/1',
    datasetVersion: DATASET_VERSION,
    description: 'Deterministic synthetic wildlife observations for accessibility research. No real people, locations or wildlife records are represented.',
    synthetic: true,
    seed: SEED,
    generatedBy: 'scripts/wildlife-data.mjs',
    licence: 'MIT (fictional research data)',
    coverage: {
      years: YEARS,
      months: MONTH_NAMES,
      species: SPECIES.map((species) => species.name),
      regions: REGIONS.map((region) => region.name),
      habitats: HABITATS
    },
    notes: [
      'All observations are synthetic and are not evidence about real goose populations.',
      'Greylag goose has no observations in 2024 to provide a deterministic empty state.',
      'Some counts are null to represent a missing observation; null is not zero.',
      'The dataset includes zero counts, a large outlier, uncertain records and long region labels.'
    ],
    species: SPECIES,
    regions: REGIONS,
    observations
  }
}

export function buildWildlifeDataset () {
  return buildDataset()
}

function main () {
  const content = `${JSON.stringify(buildDataset(), null, 2)}\n`
  const check = process.argv.includes('--check')

  if (check) {
    const current = fs.existsSync(OUTPUT) ? fs.readFileSync(OUTPUT, 'utf8') : ''
    if (current !== content) {
      console.error('Wildlife dataset is out of sync. Run `node scripts/wildlife-data.mjs` and commit the result.')
      process.exitCode = 1
      return
    }
    console.log('Wildlife dataset is reproducible and in sync')
    return
  }

  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true })
  fs.writeFileSync(OUTPUT, content)
  const dataset = buildDataset()
  console.log(`Wrote ${path.relative(ROOT, OUTPUT)}: ${dataset.observations.length} observations, seed ${SEED}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()

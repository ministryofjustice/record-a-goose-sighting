/**
 * Builds the static version of the site.
 *
 * Two rendering contexts are kept separate:
 *
 *   1. The original Nunjucks exercise pages, which keep their own unbranded
 *      layout so that the intentional defects are not changed.
 *   2. The accessible shared site shell used by the research infrastructure.
 *
 * Both are rendered at build time. The site shell and the exercise do not
 * share global CSS, so a shared style change cannot silently repair an
 * intentional experimental barrier.
 *
 * Usage:
 *   node scripts/build.mjs
 *   SITE_BASE=/record-a-goose-sighting/ node scripts/build.mjs
 *   SITE_BASE=/ node scripts/build.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

import nunjucks from 'nunjucks'
import * as sass from 'sass'

import { loadResources } from './lib/resources.mjs'
import {
  buildEvaluationManifest,
  buildJourneyManifest,
  buildNavigation,
  buildScenarioManifest,
  buildSearchIndex,
  buildStaticSiteIndex,
  loadSiteSources,
  writeJson
} from './lib/site.mjs'
import {
  filterObservations,
  formatNumber,
  groupTotals,
  loadWildlifeDataset,
  monthlyBySpecies,
  summarise,
  toCsv
} from './lib/wildlife.mjs'
import {
  barChart,
  escapeHtml,
  lineChart,
  lineChartSummary,
  lineChartTable,
  regionTable,
  schematicMap
} from './lib/visualisations.mjs'

const require = createRequire(import.meta.url)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const CACHE = path.join(ROOT, '.cache')
const GOVUK_ROOT = path.join(ROOT, 'node_modules/govuk-frontend')

const pkg = require('../package.json')
const govukPkg = require('govuk-frontend/package.json')

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = MONTHS.map((month) => month.slice(0, 3))

/**
 * Normalise the deployment path so that both a repository subpath and a
 * domain root work. Always returns a value with a leading and trailing slash.
 */
function normalizeBase (value) {
  const trimmed = String(value || '/').trim()
  const inner = trimmed.replace(/^\/+|\/+$/g, '')

  if (inner === '') return '/'

  if (inner.includes('\\') || inner.split('/').includes('..')) {
    throw new Error(`SITE_BASE must be a simple path, received: ${value}`)
  }

  return `/${inner}/`
}

const baseUrl = normalizeBase(process.env.SITE_BASE || '/record-a-goose-sighting/')

function siteUrl (route = '') {
  return baseUrl + String(route).replace(/^\/+/, '')
}

const EXERCISE_PAGES = [
  'resources',
  'blind-spots',
  'steps/start',
  'steps/geese-liked',
  'steps/goose-type',
  'steps/date-saw-goose',
  'steps/check-your-answers',
  'steps/end',
  'steps/worksheet',
  'steps/answers',
  'steps/keyboard-practice'
]

/**
 * Sass assets. The exercise keeps GOV.UK Frontend 3 so that the intentional
 * accessibility problems are unchanged. The shared site shell has its own
 * stylesheet and does not import GOV.UK Frontend.
 */
function buildExerciseStyles () {
  fs.mkdirSync(CACHE, { recursive: true })
  const entry = path.join(CACHE, 'unbranded.build.scss')
  fs.writeFileSync(entry, [
    `$govuk-assets-path: "${siteUrl('public/')}";`,
    '@import "unbranded";',
    ''
  ].join('\n'))

  const result = sass.compile(entry, {
    loadPaths: [ROOT, path.join(ROOT, 'app/assets/sass')],
    style: 'expanded',
    quietDeps: true,
    silenceDeprecations: ['import']
  })

  const expectedSelectors = [
    '.goose-liked-hint',
    '.justified-text',
    '.link:focus',
    '.custom-list',
    '.govuk-panel--confirmation',
    '.app-banner--warning'
  ]

  for (const selector of expectedSelectors) {
    if (!result.css.includes(selector)) {
      throw new Error(`Compiled stylesheet is missing required rule: ${selector}`)
    }
  }

  const destination = path.join(DIST, 'public/stylesheets/unbranded.css')
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.writeFileSync(destination, result.css)

  return { bytes: Buffer.byteLength(result.css), entry }
}

function buildSiteStyles () {
  const entry = path.join(ROOT, 'app/assets/sass/site.scss')
  const result = sass.compile(entry, {
    loadPaths: [ROOT],
    style: 'expanded',
    quietDeps: true,
    silenceDeprecations: ['import']
  })

  const expectedSelectors = [
    '.goose-skip-link',
    '.goose-nav',
    '.goose-chart',
    '.goose-map',
    '.goose-table',
    '@media (forced-colors: active)',
    '@media (prefers-reduced-motion: reduce)'
  ]

  for (const selector of expectedSelectors) {
    if (!result.css.includes(selector)) {
      throw new Error(`Compiled site stylesheet is missing required rule: ${selector}`)
    }
  }

  const destination = path.join(DIST, 'public/stylesheets/site.css')
  fs.mkdirSync(path.dirname(destination), { recursive: true })
  fs.writeFileSync(destination, result.css)

  return { bytes: Buffer.byteLength(result.css) }
}

function copyDirectory (source, target, { overwrite = true } = {}) {
  if (!fs.existsSync(source)) {
    throw new Error(`Missing asset directory: ${source}`)
  }

  fs.mkdirSync(target, { recursive: true })

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue

    const from = path.join(source, entry.name)
    const to = path.join(target, entry.name)

    if (entry.isDirectory()) {
      copyDirectory(from, to, { overwrite })
      continue
    }

    if (!overwrite && fs.existsSync(to)) continue

    fs.copyFileSync(from, to)
  }
}

function copyAssets () {
  const assets = [
    [path.join(GOVUK_ROOT, 'govuk/assets/images'), path.join(DIST, 'public/images')],
    [path.join(ROOT, 'app/assets/images'), path.join(DIST, 'public/images')],
    [path.join(GOVUK_ROOT, 'govuk/assets/fonts'), path.join(DIST, 'public/fonts')],
    [path.join(ROOT, 'app/assets/javascripts'), path.join(DIST, 'public/javascripts')]
  ]

  for (const [source, target] of assets) {
    copyDirectory(source, target)
  }

  const frontendScript = path.join(GOVUK_ROOT, 'govuk/all.js')
  const frontendTarget = path.join(DIST, 'public/javascripts/govuk-frontend.js')

  if (!fs.existsSync(frontendScript)) {
    throw new Error(`Missing GOV.UK Frontend script: ${frontendScript}`)
  }

  fs.copyFileSync(frontendScript, frontendTarget)

  return { frontendBrand: govukPkg.version }
}

function createEnvironment () {
  const loader = new nunjucks.FileSystemLoader([
    path.join(ROOT, 'app/views'),
    GOVUK_ROOT
  ], { noCache: true })

  const env = new nunjucks.Environment(loader, { autoescape: true })
  env.addGlobal('siteUrl', siteUrl)

  return env
}

/* ------------------------------------------------------------------------- *
 * Shared site content
 * ------------------------------------------------------------------------- */

const CLASSIFICATION_LABELS = {
  infrastructure: 'Infrastructure',
  'mixed-environment': 'Mixed environment',
  'isolated-fixture': 'Isolated fixture'
}

const STATUS_LABELS = {
  'supported-now': 'Supported now',
  'supported-with-configuration': 'Supported with existing configuration',
  'requires-upstream': 'Requires Open Scans changes',
  'requires-manual-evaluation': 'Requires manual evaluation',
  'not-yet-supported': 'Not yet supported'
}

function regionTotalsBySlug (observations, regions) {
  const totals = new Map(regions.map((region) => [region.slug, { label: region.name, total: 0, records: 0, missing: 0 }]))
  for (const observation of observations) {
    const entry = totals.get(observation.regionSlug)
    if (!entry) continue
    entry.records += 1
    if (Number.isInteger(observation.count)) entry.total += observation.count
    else entry.missing += 1
  }
  return totals
}

function observationsTable (observations, { id, caption, limit = null }) {
  const rows = [...observations]
    .sort((first, second) => second.date.localeCompare(first.date) || first.id.localeCompare(second.id))
    .slice(0, limit ?? observations.length)

  const body = rows.map((observation) => `<tr>
    <th scope="row"><code class="goose-code">${escapeHtml(observation.id)}</code></th>
    <td>${escapeHtml(observation.date)}</td>
    <td>${escapeHtml(observation.species)}</td>
    <td>${observation.count === null ? 'Not recorded' : formatNumber(observation.count)}</td>
    <td>${escapeHtml(observation.region)}</td>
    <td>${escapeHtml(observation.habitat)}</td>
    <td>${escapeHtml(observation.verificationStatus)}</td>
  </tr>`).join('')

  return `<div class="goose-table-wrapper" tabindex="0" role="region" aria-label="${escapeHtml(caption)}">
    <table class="goose-table" id="${id}">
      <caption>${escapeHtml(caption)}</caption>
      <thead>
        <tr>
          <th scope="col">Record</th>
          <th scope="col">Date</th>
          <th scope="col">Species</th>
          <th scope="col">Count</th>
          <th scope="col">Region</th>
          <th scope="col">Habitat</th>
          <th scope="col">Verification</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>
  </div>`
}

function speciesTable (rows, { id, caption }) {
  const body = rows.map((row) => `<tr><th scope="row">${escapeHtml(row.label)}</th><td>${formatNumber(row.total)}</td><td>${formatNumber(row.records)}</td><td>${formatNumber(row.missing)}</td></tr>`).join('')
  return `<div class="goose-table-wrapper" tabindex="0" role="region" aria-label="${escapeHtml(caption)}">
    <table class="goose-table" id="${id}">
      <caption>${escapeHtml(caption)}</caption>
      <thead><tr><th scope="col">Species</th><th scope="col">Recorded sightings</th><th scope="col">Records</th><th scope="col">Missing counts</th></tr></thead>
      <tbody>${body}</tbody>
    </table>
  </div>`
}

function emptyMonthlyTable (id, caption, columns) {
  const head = columns.map((column) => `<th scope="col">${escapeHtml(column)}</th>`).join('')
  return `<div class="goose-table-wrapper" tabindex="0" role="region" aria-label="${escapeHtml(caption)}">
    <table class="goose-table" id="${id}">
      <caption>${escapeHtml(caption)}</caption>
      <thead><tr><th scope="col">Month</th>${head}</tr></thead>
      <tbody><tr><td colspan="${columns.length + 1}">No observations match this view.</td></tr></tbody>
    </table>
  </div>`
}

function buildStatisticsView (dataset, { year = null, speciesSlug = null }) {
  const filtered = filterObservations(dataset.observations, { year, speciesSlug })
  const selectedSpecies = speciesSlug ? dataset.species.find((entry) => entry.slug === speciesSlug) : null
  const empty = filtered.length === 0
  const summary = summarise(filtered)

  const labelParts = [year ? String(year) : 'All years', selectedSpecies ? selectedSpecies.name : 'All species']
  const label = labelParts.join(' · ')

  const series = empty ? [] : monthlyBySpecies(filtered, selectedSpecies ? [selectedSpecies] : dataset.species)
  const chartHeading = `Monthly recorded sightings — ${label}`
  let chartSvg = ''
  let summaryText = ''
  let tableHtml = ''

  if (empty) {
    tableHtml = emptyMonthlyTable('statistics-table', `Monthly recorded sightings — ${label}`, selectedSpecies ? [selectedSpecies.name] : dataset.species.map((entry) => entry.name))
  } else {
    const chartTitle = `Monthly recorded sightings — ${label}`
    const chartDescription = `Line chart of monthly recorded sightings for ${selectedSpecies ? selectedSpecies.name : 'each species'} in ${year ? year : 'all years'}. The data table below contains the same values.`
    chartSvg = lineChart({ id: 'statistics-chart', title: chartTitle, description: chartDescription, labels: MONTHS_SHORT, series })
    summaryText = lineChartSummary(series, MONTHS)
    tableHtml = lineChartTable({ id: 'statistics-table', series, labels: MONTHS, caption: `Monthly recorded sightings — ${label}` })
  }

  const regionRows = dataset.regions.map((region) => {
    const entry = summary.byRegion.find((row) => row.label === region.name)
    return entry || { label: region.name, total: 0, records: 0, missing: 0 }
  }).sort((first, second) => second.total - first.total || first.label.localeCompare(second.label))

  const routeFor = (nextYear, nextSpecies) => {
    if (nextYear && nextSpecies) return `explore/statistics/${nextYear}/${nextSpecies}/`
    if (nextYear) return `explore/statistics/${nextYear}/`
    if (nextSpecies) return `explore/statistics/species/${nextSpecies}/`
    return 'explore/statistics/'
  }

  const yearLinks = [
    { label: 'All years', href: siteUrl(routeFor(null, speciesSlug)), current: year === null },
    ...dataset.coverage.years.map((entry) => ({
      label: String(entry),
      href: siteUrl(routeFor(entry, speciesSlug)),
      current: String(entry) === String(year)
    }))
  ]

  const speciesLinks = [
    { label: 'All species', href: siteUrl(routeFor(year, null)), current: speciesSlug === null },
    ...dataset.species.map((entry) => ({
      label: entry.name,
      href: siteUrl(routeFor(year, entry.slug)),
      current: entry.slug === speciesSlug
    }))
  ]

  const qualityNote = empty
    ? 'This view has no records. No count is treated as zero simply because a filter returns nothing.'
    : `${summary.missingRecords} of ${summary.records} records in this view have no count. ${summary.zeroRecords} records contain a recorded zero. ${filtered.filter((observation) => observation.verificationStatus === 'uncertain').length} records are marked uncertain. Null counts are excluded from totals and are never treated as zero.`

  return {
    year,
    speciesSlug,
    label,
    chartHeading,
    chartSvg,
    summary: summaryText,
    tableHtml,
    regionChartSvg: empty
      ? ''
      : barChart({
          id: 'statistics-region-chart',
          title: `Regional recorded sightings — ${label}`,
          description: 'Horizontal bar chart of recorded sightings by region using short region names. The table below contains the same values and the full region names.',
          rows: regionRows.map((row) => ({
            ...row,
            label: dataset.regions.find((region) => region.name === row.label)?.shortName || row.label
          }))
        }),
    regionTable: regionTable({ rows: regionRows, caption: `Regional totals — ${label}`, id: 'statistics-region-table' }),
    qualityNote,
    empty,
    isDefault: year === null && speciesSlug === null,
    resetHref: siteUrl('explore/statistics/'),
    yearLinks,
    speciesLinks
  }
}

function buildMapView (dataset, { regionSlug = null }) {
  const region = regionSlug ? dataset.regions.find((entry) => entry.slug === regionSlug) : null
  const filtered = filterObservations(dataset.observations, { regionSlug })
  const totals = regionTotalsBySlug(dataset.observations, dataset.regions)
  const highest = [...totals.values()].sort((first, second) => second.total - first.total)[0]
  const summary = summarise(filtered)

  const heading = region ? region.name : 'All regions'
  const summaryText = region
    ? `${region.summary} This view contains ${summary.records} observations and ${formatNumber(summary.total)} recorded sightings.`
    : `Five fictional regions. ${highest.label} has the highest recorded total, with ${formatNumber(highest.total)} sightings.`

  const regionLinks = [
    { label: 'All regions', href: siteUrl('explore/map/'), current: regionSlug === null },
    ...dataset.regions.map((entry) => ({
      label: entry.name,
      href: siteUrl(`explore/map/region/${entry.slug}/`),
      current: entry.slug === regionSlug
    }))
  ]

  const regionRows = dataset.regions.map((entry) => totals.get(entry.slug) || {
    label: entry.name,
    total: 0,
    records: 0,
    missing: 0
  }).sort((first, second) => second.total - first.total || first.label.localeCompare(second.label))

  const speciesRows = groupTotals(filtered, 'species')
  const empty = filtered.length === 0
  const recordSummary = `${summary.records} observations in this view. The table shows the twelve most recent records; the full table is on the browse page.`

  return {
    heading,
    summary: summaryText,
    mapSvg: schematicMap({
      id: 'sightings-map',
      title: region ? `Schematic sightings map with ${region.name} selected` : 'Schematic map of recorded sightings by region',
      description: region
        ? `Five fictional regions. ${region.name} is selected. Each region shows its recorded sightings total as a number inside a marker.`
        : `Five fictional regions with recorded sightings totals shown as numbers inside markers. ${highest.label} has the highest total.`,
      regions: dataset.regions,
      totals,
      selectedSlug: regionSlug
    }),
    regionLinks,
    regionTable: regionTable({
      rows: regionRows,
      caption: 'Regional totals — the equivalent alternative to the map',
      selectedLabel: region ? region.name : null,
      id: 'map-region-table'
    }),
    speciesTable: speciesTable(speciesRows, {
      id: 'map-species-table',
      caption: `Species totals — ${heading}`
    }),
    recordsTable: observationsTable(filtered, {
      id: 'map-records-table',
      caption: `Most recent observations — ${heading}`,
      limit: 12
    }),
    recordSummary,
    empty
  }
}

function buildExperiments (dataset) {
  const year = 2026
  const yearObservations = filterObservations(dataset.observations, { year })
  const series = monthlyBySpecies(yearObservations, dataset.species)
    .filter((entry) => entry.slug === 'canada-goose' || entry.slug === 'snow-goose')

  const tableFor = (id, caption) => lineChartTable({ id, series, labels: MONTHS, caption })
  const chartFor = (id, options, suffix) => lineChart({
    id,
    title: `Monthly recorded sightings by species — ${suffix}`,
    description: `Line chart of Canada goose and snow goose monthly sightings in ${year}. The data table contains the same values.`,
    labels: MONTHS_SHORT,
    series,
    options
  })

  const definitions = [
    {
      slug: 'colour-only',
      title: 'Colour and series identification',
      pageTitle: 'Colour and series identification experiment',
      researchQuestion: 'Can you identify which line belongs to which species without relying on colour perception?',
      scenarioId: 'SCN-VISUALISATION-COLOUR-001',
      investigation: 'Compare the two charts with a simulated colour-vision difference, forced colours or a greyscale print. Record whether the line style, marker shape, direct label or table lets you identify each species.',
      variantA: {
        description: 'Monthly recorded sightings. The two series use the same line style and marker; only the colour differs.',
        svg: chartFor('chart-a', { colourOnly: true }, 'chart A'),
        table: tableFor('chart-a-table', 'Monthly recorded sightings — chart A')
      },
      variantB: {
        description: 'Monthly recorded sightings. Line patterns, marker shapes and direct labels provide non-colour distinctions.',
        svg: chartFor('chart-b', {}, 'chart B'),
        table: tableFor('chart-b-table', 'Monthly recorded sightings — chart B')
      }
    },
    {
      slug: 'missing-name',
      title: 'Chart naming in the accessibility tree',
      pageTitle: 'Chart naming experiment',
      researchQuestion: 'Does each chart expose an accessible name and description that identify its purpose?',
      scenarioId: 'SCN-VISUALISATION-NAME-001',
      investigation: 'Inspect each chart in the accessibility tree. Record whether it has a name, whether the name describes the data, and whether the description adds information that the table does not.',
      variantA: {
        description: 'Monthly recorded sightings. The chart has no title or description in its accessible representation.',
        svg: chartFor('chart-a', { omitName: true }, 'chart A'),
        table: tableFor('chart-a-table', 'Monthly recorded sightings — chart A')
      },
      variantB: {
        description: 'Monthly recorded sightings. The chart exposes a title and a description.',
        svg: chartFor('chart-b', {}, 'chart B'),
        table: tableFor('chart-b-table', 'Monthly recorded sightings — chart B')
      }
    },
    {
      slug: 'hover-only',
      title: 'Values available only on hover',
      pageTitle: 'Hover-only values experiment',
      researchQuestion: 'Can a keyboard or touch user obtain the values that a pointer user sees on hover?',
      scenarioId: 'SCN-VISUALISATION-HOVER-001',
      investigation: 'Try to read individual point values with a keyboard and on a touch device. Record which method reveals the value and whether the same information is available without hovering.',
      variantA: {
        description: 'Monthly recorded sightings. Individual point values are available only as a pointer-hover title.',
        svg: chartFor('chart-a', { hoverOnly: true }, 'chart A'),
        table: null
      },
      variantB: {
        description: 'Monthly recorded sightings. Values are labelled and the table provides the same data.',
        svg: chartFor('chart-b', {}, 'chart B'),
        table: tableFor('chart-b-table', 'Monthly recorded sightings — chart B')
      }
    },
    {
      slug: 'misleading-axis',
      title: 'Axis scale and interpretation',
      pageTitle: 'Axis scale experiment',
      researchQuestion: 'Does the vertical axis communicate the scale honestly, and does the chart overstate a change?',
      scenarioId: 'SCN-VISUALISATION-AXIS-001',
      investigation: 'Compare the visual impression of change with the values in each table. Decide whether the chart supports an accurate comparison or encourages an exaggerated reading.',
      variantA: {
        description: 'Monthly recorded sightings. The vertical axis does not start at zero and there is no axis-break note.',
        svg: chartFor('chart-a', { misleadingAxis: true }, 'chart A'),
        table: tableFor('chart-a-table', 'Monthly recorded sightings — chart A')
      },
      variantB: {
        description: 'Monthly recorded sightings. The vertical axis starts at zero and states its scale.',
        svg: chartFor('chart-b', {}, 'chart B'),
        table: tableFor('chart-b-table', 'Monthly recorded sightings — chart B')
      }
    }
  ]

  return definitions.map((experiment) => ({
    ...experiment,
    route: `explore/experiments/${experiment.slug}/`
  }))
}

function classificationForRoute (pageClassifications, route) {
  const current = String(route).replace(/^\/+|\/+$/g, '')
  const matches = pageClassifications.routes.filter((entry) => {
    const pattern = String(entry.pattern).replace(/^\/+|\/+$/g, '')
    if (pattern === '') return current === ''
    return current === pattern || current.startsWith(`${pattern}/`)
  }).sort((first, second) => second.pattern.length - first.pattern.length)
  return matches[0]?.classification || null
}

function createSitePageSpecs (sources) {
  const { navigation, journeys, scenarios, capability, aiTasks, dataset, pageClassifications } = sources
  const specs = []

  const add = (spec) => {
    specs.push({
      template: 'layout_site.html',
      pageScripts: [],
      pageClassification: 'infrastructure',
      ...spec
    })
  }

  add({
    route: '',
    output: 'index.html',
    template: 'index.html',
    title: 'Record a Goose Sighting',
    summary: 'An accessibility research playground of fictional wildlife services, user journeys, data visualisations and controlled experiments.',
    section: 'Home',
    type: 'home'
  })

  add({
    route: 'explore/',
    output: 'explore/index.html',
    template: 'explore/index.html',
    title: 'Explore fictional wildlife',
    summary: 'Species information, synthetic sightings, statistics, a schematic map and controlled experiments.',
    section: 'Explore',
    type: 'service'
  })

  const speciesList = dataset.species.map((species) => {
    const observations = filterObservations(dataset.observations, { speciesSlug: species.slug })
    const summary = summarise(observations)
    const years = [...new Set(observations.map((observation) => observation.year))].sort()
    return {
      ...species,
      records: summary.records,
      total: formatNumber(summary.total),
      missing: summary.missingRecords,
      years: years.length ? years.join(', ') : 'None'
    }
  })

  add({
    route: 'explore/species/',
    output: 'explore/species/index.html',
    template: 'explore/species.html',
    title: 'Species information',
    summary: 'Identification notes and synthetic recorded totals for four goose species.',
    section: 'Explore',
    type: 'service',
    context: { speciesList }
  })

  add({
    route: 'explore/sightings/',
    output: 'explore/sightings/index.html',
    template: 'explore/sightings.html',
    title: 'Browse wildlife observations',
    summary: 'The complete synthetic observation table, including missing, zero, uncertain and outlier values.',
    section: 'Explore',
    type: 'service',
    context: {
      sightings: {
        count: dataset.observations.length,
        table: observationsTable(dataset.observations, {
          id: 'all-observations',
          caption: `All ${dataset.observations.length} synthetic wildlife observations`
        })
      }
    }
  })

  const statisticsVariants = [{ year: null, speciesSlug: null }]
  for (const year of dataset.coverage.years) statisticsVariants.push({ year, speciesSlug: null })
  for (const species of dataset.species) statisticsVariants.push({ year: null, speciesSlug: species.slug })
  for (const year of dataset.coverage.years) {
    for (const species of dataset.species) statisticsVariants.push({ year, speciesSlug: species.slug })
  }

  for (const variant of statisticsVariants) {
    const view = buildStatisticsView(dataset, variant)
    const route = view.isDefault
      ? 'explore/statistics/'
      : variant.year && variant.speciesSlug
        ? `explore/statistics/${variant.year}/${variant.speciesSlug}/`
        : variant.year
          ? `explore/statistics/${variant.year}/`
          : `explore/statistics/species/${variant.speciesSlug}/`
    add({
      route,
      output: `${route}index.html`,
      template: 'explore/statistics.html',
      title: 'Wildlife statistics',
      summary: `Monthly synthetic sightings — ${view.label}.`,
      section: 'Explore',
      type: 'service',
      search: view.isDefault,
      context: { view }
    })
  }

  add({
    route: 'explore/map/',
    output: 'explore/map/index.html',
    template: 'explore/map.html',
    title: 'Wildlife sightings map',
    summary: 'A schematic map of fictional regions with a regional summary and observation list alternative.',
    section: 'Explore',
    type: 'service',
    context: { mapView: buildMapView(dataset, {}) }
  })

  for (const region of dataset.regions) {
    const route = `explore/map/region/${region.slug}/`
    add({
      route,
      output: `${route}index.html`,
      template: 'explore/map.html',
      title: `Wildlife sightings map — ${region.name}`,
      summary: region.summary,
      section: 'Explore',
      type: 'service',
      search: false,
      context: { mapView: buildMapView(dataset, { regionSlug: region.slug }) }
    })
  }

  const experiments = buildExperiments(dataset)
  add({
    route: 'explore/experiments/',
    output: 'explore/experiments/index.html',
    template: 'explore/experiments/index.html',
    title: 'Data visualisation experiments',
    summary: 'Controlled chart variants with one declared difference each.',
    section: 'Explore',
    type: 'experiment',
    pageClassification: 'mixed-environment',
    context: { experiments }
  })

  for (const experiment of experiments) {
    add({
      route: experiment.route,
      output: `${experiment.route}index.html`,
      template: 'explore/experiments/experiment.html',
      title: experiment.title,
      summary: experiment.researchQuestion,
      section: 'Explore',
      type: 'experiment',
      pageClassification: 'mixed-environment',
      context: { experiment }
    })
  }

  const journeyList = journeys.journeys.map((journey) => ({
    ...journey,
    entryHref: siteUrl(journey.entryPoint),
    entryPointLabel: journey.entryPoint,
    pageClassificationLabel: CLASSIFICATION_LABELS[journey.pageClassification],
    technologiesLabel: journey.technologies.join(', '),
    stepCount: String(journey.steps.length),
    scenarioLabel: journey.scenarioRefs.join(', ') || 'None'
  }))

  add({
    route: 'journeys/',
    output: 'journeys/index.html',
    template: 'journeys/index.html',
    title: 'User journeys',
    summary: 'Registered user objectives with task instructions, expected states, success conditions and reset strategies.',
    section: 'User journeys',
    type: 'journey',
    context: { journeyList }
  })

  for (const journey of journeys.journeys) {
    const decorated = {
      ...journey,
      entryHref: siteUrl(journey.entryPoint),
      entryPointLabel: journey.entryPoint,
      pageClassificationLabel: CLASSIFICATION_LABELS[journey.pageClassification],
      technologiesLabel: journey.technologies.join(', '),
      variants: (journey.variants || []).map((variant) => ({ ...variant, href: siteUrl(variant.entryPoint) })),
      steps: journey.steps.map((step) => ({ ...step, href: siteUrl(step.route) }))
    }
    add({
      route: `journeys/${journey.slug}/`,
      output: `journeys/${journey.slug}/index.html`,
      template: 'journeys/journey.html',
      title: journey.title,
      summary: journey.objective,
      section: 'User journeys',
      type: 'journey',
      search: false,
      context: { journey: decorated }
    })
  }

  const journeyReference = journeys.journeys.map((journey) => ({
    ...journey,
    entryHref: siteUrl(journey.entryPoint),
    technologiesLabel: journey.technologies.join(', '),
    scenarioLabel: journey.scenarioRefs.join(', ') || 'None',
    steps: journey.steps.map((step) => ({
      ...step,
      defectLabel: step.defectRefs.length ? step.defectRefs.join(', ') : 'None declared',
      controlLabel: step.controlRefs.length ? step.controlRefs.join(', ') : 'None declared'
    }))
  }))

  add({
    route: 'journeys/reference/',
    output: 'journeys/reference/index.html',
    template: 'journeys/reference.html',
    title: 'Journey research reference',
    summary: 'Journey and step identifiers, known defect references, control references and scenarios.',
    section: 'User journeys',
    type: 'reference',
    context: { journeyReference }
  })

  const learnPages = [
    ['testing-limitations', 'Accessibility testing limitations', 'False positives, false negatives and the difference between a rule result and conformance.'],
    ['manual-testing', 'Manual accessibility testing', 'Keyboard, focus, reflow, text spacing, forced colours and journey checks.'],
    ['assistive-technology', 'Assistive technology testing', 'Screen readers, speech input, switch access and magnification with an evidence boundary.'],
    ['ai-assisted-evaluation', 'AI-assisted accessibility evaluation', 'Evaluation modes, task manifests and the limits of public benchmarks.'],
    ['training-exercises', 'Training exercises', 'Five short exercises that ask for evidence rather than a score.']
  ]

  add({
    route: 'learn/',
    output: 'learn/index.html',
    template: 'learn/index.html',
    title: 'Learn about accessibility testing',
    summary: 'Testing limitations, manual methods, assistive technology, AI-assisted evaluation and training.',
    section: 'Learn',
    type: 'guide'
  })

  for (const [slug, title, summary] of learnPages) {
    add({
      route: `learn/${slug}/`,
      output: `learn/${slug}/index.html`,
      template: `learn/${slug}.html`,
      title,
      summary,
      section: 'Learn',
      type: 'guide'
    })
  }

  const capabilityWithLabels = {
    ...capability,
    capabilities: capability.capabilities.map((item) => ({
      ...item,
      statusLabel: STATUS_LABELS[item.status] || item.status
    }))
  }

  add({
    route: 'results/',
    output: 'results/index.html',
    template: 'results/index.html',
    title: 'Independent test results',
    summary: 'The results boundary, capability mapping and the rules for comparable evaluation.',
    section: 'Test results',
    type: 'results',
    context: {
      capability: capabilityWithLabels,
      journeyCoverage: journeys.journeys.map((journey) => ({
        id: journey.id,
        title: journey.title,
        steps: journey.steps.length,
        scenarios: journey.scenarioRefs.length,
        automationLabel: journey.id === 'JRN-001'
          ? 'Automated completion'
          : journey.id === 'JRN-003'
            ? 'Automated completion in three variants'
            : journey.id === 'JRN-002'
              ? 'Partial automated checks'
              : 'Automated page checks only'
      })),
      coverageTotals: {
        journeys: journeys.journeys.length,
        steps: journeys.journeys.reduce((total, journey) => total + journey.steps.length, 0),
        scenarios: scenarios.scenarios.length
      }
    }
  })

  add({
    route: 'results/methodology/',
    output: 'results/methodology/index.html',
    template: 'results/methodology.html',
    title: 'Result methodology',
    summary: 'Reference expectations, observed results, adjudication, denominators and comparability.',
    section: 'Test results',
    type: 'results'
  })

  const scenarioList = scenarios.scenarios.map((scenario) => {
    const conditions = scenario.conditions
    const conditionParts = [
      conditions.browser,
      conditions.colorScheme ? `appearance: ${conditions.colorScheme}` : null,
      conditions.forcedColors === 'active' ? 'forced colours active' : null,
      conditions.reducedMotion === 'reduce' ? 'reduced motion' : null,
      conditions.viewport ? `${conditions.viewport.width}×${conditions.viewport.height}` : null,
      conditions.orientation,
      conditions.javascript === false ? 'JavaScript disabled' : null,
      conditions.media === 'print' ? 'print media' : null,
      conditions.input
    ].filter(Boolean)
    return {
      ...scenario,
      conditionsLabel: conditionParts.join('; '),
      scopeLabel: `${scenario.journeyRefs.length} journey(s); ${scenario.targets.length} additional target(s)`,
      expectationLabel: `${scenario.expectedDefectRefs.length} defect(s); ${scenario.expectedControlRefs.length} control(s)`
    }
  })

  add({
    route: 'results/scenarios/',
    output: 'results/scenarios/index.html',
    template: 'results/scenarios.html',
    title: 'Scenario coverage',
    summary: 'Reproducible conditions, scope and declared reference expectations.',
    section: 'Test results',
    type: 'results',
    context: {
      scenarioList,
      scenarioSummary: `${scenarioList.length} scenarios: ${scenarioList.filter((scenario) => scenario.baseline).length} stable baseline and ${scenarioList.filter((scenario) => scenario.rotation).length} rotating.`
    }
  })

  add({
    route: 'reference/',
    output: 'reference/index.html',
    template: 'reference/index.html',
    title: 'Reference',
    summary: 'Stable identifiers, registries, manifests and methodology for researchers and tool maintainers.',
    section: 'Reference',
    type: 'reference'
  })

  add({
    route: 'reference/dataset/',
    output: 'reference/dataset/index.html',
    template: 'reference/dataset.html',
    title: 'Synthetic wildlife dataset',
    summary: 'Deterministic dataset provenance, fields, controlled edge cases and downloads.',
    section: 'Reference',
    type: 'reference',
    context: {
      dataset: {
        ...dataset,
        counts: {
          observations: dataset.observations.length,
          years: dataset.coverage.years.length,
          species: dataset.species.length,
          regions: dataset.regions.length,
          missing: dataset.observations.filter((observation) => observation.count === null).length,
          zero: dataset.observations.filter((observation) => observation.count === 0).length
        }
      }
    }
  })

  add({
    route: 'reference/scenarios/',
    output: 'reference/scenarios/index.html',
    template: 'reference/scenarios.html',
    title: 'Scenario reference',
    summary: 'Every reproducible condition, its scope, declared expectations and review status.',
    section: 'Reference',
    type: 'reference',
    context: {
      scenarioReference: scenarios.scenarios.map((scenario) => {
        const conditions = Object.entries(scenario.conditions)
          .filter(([key]) => key !== 'viewport')
          .map(([key, value]) => `${key}: ${value}`)
        if (scenario.conditions.viewport) conditions.push(`viewport: ${scenario.conditions.viewport.width}×${scenario.conditions.viewport.height}`)
        return {
          ...scenario,
          rotationLabel: scenario.baseline ? 'Stable baseline' : scenario.rotation ? 'Rotating scenario' : 'Targeted scenario',
          conditionsLabel: conditions.join('; '),
          journeyLabel: scenario.journeyRefs.join(', ') || 'None',
          targetLabel: scenario.targets.join(', ') || 'None',
          defectLabel: scenario.expectedDefectRefs.join(', ') || 'None declared',
          controlLabel: scenario.expectedControlRefs.join(', ') || 'None declared'
        }
      })
    }
  })

  add({
    route: 'reference/methodology/',
    output: 'reference/methodology/index.html',
    template: 'reference/methodology.html',
    title: 'Research methodology',
    summary: 'Page classifications, registries, conditional barriers and evidence separation.',
    section: 'Reference',
    type: 'reference'
  })

  const siteIndexSource = specs
    .filter((spec) => spec.search !== false)
    .map((spec) => ({
      route: spec.route,
      title: spec.title,
      summary: spec.summary,
      section: spec.section,
      type: spec.type
    }))

  add({
    route: 'search/',
    output: 'search/index.html',
    template: 'search/index.html',
    title: 'Search',
    summary: 'Search the website or look up research reference identifiers.',
    section: 'Site tools',
    type: 'search',
    pageScripts: ['public/javascripts/search.js'],
    context: { siteIndex: buildStaticSiteIndex(siteIndexSource, baseUrl) }
  })

  add({
    route: 'settings/',
    output: 'settings/index.html',
    template: 'settings/index.html',
    title: 'Accessibility settings',
    summary: 'Choose light, dark or system appearance and learn about other platform preferences.',
    section: 'Site tools',
    type: 'settings',
    context: { appearancePreference: 'system', appearanceCurrent: 'System appearance' }
  })

  // Keep the search index independent of the search page itself.
  const searchablePages = specs
    .filter((spec) => spec.search !== false)
    .map((spec) => ({
      route: spec.route,
      title: spec.title,
      summary: spec.summary,
      section: spec.section,
      type: spec.type
    }))

  return { specs, searchablePages, experiments, capabilityWithLabels, aiTasks }
}

function validateJourneysAndScenarios ({ journeys, scenarios, defects, controls, routes }) {
  const errors = []
  const defectIds = new Set(defects.defects.map((defect) => defect.id))
  const controlIds = new Set(controls.controls.map((control) => control.id))
  const journeyIds = new Set()
  const stepIds = new Set()

  for (const journey of journeys.journeys) {
    if (journeyIds.has(journey.id)) errors.push(`journey ${journey.id}: duplicate id`)
    journeyIds.add(journey.id)
    if (!journey.steps.length) errors.push(`journey ${journey.id}: no steps`)

    for (const step of journey.steps) {
      if (stepIds.has(step.id)) errors.push(`step ${step.id}: duplicate id`)
      stepIds.add(step.id)
      if (!step.id.startsWith(`${journey.id}-S`)) errors.push(`step ${step.id}: does not belong to ${journey.id}`)
      for (const ref of step.defectRefs) {
        if (!defectIds.has(ref)) errors.push(`step ${step.id}: unknown defect reference ${ref}`)
      }
      for (const ref of step.controlRefs) {
        if (!controlIds.has(ref)) errors.push(`step ${step.id}: unknown control reference ${ref}`)
      }
    }

    for (const scenarioRef of journey.scenarioRefs) {
      if (!scenarios.scenarios.some((scenario) => scenario.id === scenarioRef)) {
        errors.push(`journey ${journey.id}: unknown scenario reference ${scenarioRef}`)
      }
    }
  }

  const scenarioIds = new Set()
  for (const scenario of scenarios.scenarios) {
    if (scenarioIds.has(scenario.id)) errors.push(`scenario ${scenario.id}: duplicate id`)
    scenarioIds.add(scenario.id)
    for (const journeyRef of scenario.journeyRefs) {
      if (!journeyIds.has(journeyRef)) errors.push(`scenario ${scenario.id}: unknown journey reference ${journeyRef}`)
    }
    for (const ref of scenario.expectedDefectRefs) {
      if (!defectIds.has(ref)) errors.push(`scenario ${scenario.id}: unknown expected defect ${ref}`)
    }
    for (const ref of scenario.expectedControlRefs) {
      if (!controlIds.has(ref)) errors.push(`scenario ${scenario.id}: unknown expected control ${ref}`)
    }
    for (const target of scenario.targets) {
      if (!routes.has(target)) errors.push(`scenario ${scenario.id}: target does not resolve to a source or generated route: ${target}`)
    }
  }

  for (const journey of journeys.journeys) {
    const check = (route, where) => {
      if (!routes.has(route)) errors.push(`${where}: route does not resolve to a source or generated route: ${route}`)
    }
    check(journey.entryPoint, `journey ${journey.id} entryPoint`)
    for (const step of journey.steps) check(step.route, `step ${step.id}`)
    for (const variant of journey.variants || []) check(variant.entryPoint, `journey ${journey.id} variant`)
  }

  if (errors.length > 0) {
    throw new Error(`Journey or scenario validation failed:\n- ${errors.join('\n- ')}`)
  }
}

function routeExists (route, generatedOutputs) {
  const pathname = String(route).split('?')[0].split('#')[0]
  if (pathname === '') return true
  if (generatedOutputs.has(pathname.endsWith('/') ? `${pathname}index.html` : pathname)) return true

  if (pathname.endsWith('.html')) {
    return fs.existsSync(path.join(ROOT, 'services', pathname))
  }

  const normalised = pathname.endsWith('/') ? pathname : `${pathname}/`
  const viewFile = path.join(ROOT, 'app/views', normalised, 'index.html')
  const viewTemplate = path.join(ROOT, 'app/views', `${normalised.replace(/\/$/, '')}.html`)
  if (fs.existsSync(viewFile) || fs.existsSync(viewTemplate)) return true

  return fs.existsSync(path.join(ROOT, 'services', normalised, 'index.html'))
}

function buildPages (env, sources, siteContent) {
  const resourceCatalogue = loadResources(ROOT)
  if (resourceCatalogue.errors.length > 0) {
    throw new Error(`Invalid resource catalogue:\n- ${resourceCatalogue.errors.join('\n- ')}`)
  }

  const inventory = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/original-goose-issues.json'), 'utf8'))
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/known-defects.json'), 'utf8'))
  const fingerprints = Object.fromEntries(
    registry.defects.map((defect) => [defect.id, defect.fingerprint])
  )

  const baseContext = {
    serviceName: 'Record a goose sighting',
    issues: inventory.issues,
    fingerprints,
    documentedTotal: inventory.counts.documentedTotal,
    automatedIssueCount: inventory.issues.filter((issue) => issue.detection?.automated?.detected).length,
    baseUrl,
    asset_path: siteUrl('public/'),
    featured: resourceCatalogue.featured,
    resources: resourceCatalogue.resources,
    resourcesByCategory: resourceCatalogue.resourcesByCategory,
    relatedProjects: resourceCatalogue.relatedProjects,
    releaseVersion: `v${pkg.version}`,
    useAutoStoreData: false,
    extensionConfig: {
      scripts: [],
      stylesheets: []
    }
  }

  const rendered = []
  const generatedOutputs = new Set()
  const siteSpecs = siteContent.specs

  for (const spec of siteSpecs) {
    generatedOutputs.add(spec.output)
    const expected = classificationForRoute(sources.pageClassifications, spec.route)
    if (expected && expected !== spec.pageClassification) {
      throw new Error(`Page classification mismatch for ${spec.route}: manifest says ${expected}, page says ${spec.pageClassification}`)
    }
  }

  const specs = [
    ...EXERCISE_PAGES.map((page) => ({
      template: `${page}.html`,
      output: page === 'index' ? 'index.html' : `${page}/index.html`,
      route: page === 'index' ? '' : `${page}/`,
      shell: false
    })),
    ...siteSpecs.map((spec) => ({ ...spec, shell: true }))
  ]

  for (const spec of specs) {
    let context
    if (spec.shell) {
      context = {
        ...baseContext,
        ...spec.context,
        bodyClasses: 'goose-site',
        pageClassification: spec.pageClassification,
        pageScripts: spec.pageScripts || [],
        navigation: buildNavigation(sources.navigation, baseUrl, spec.route),
        breadcrumbs: spec.breadcrumbs || []
      }
    } else {
      context = baseContext
    }

    let html
    try {
      html = env.render(spec.template, context)
    } catch (error) {
      throw new Error(`Failed to render ${spec.template}: ${error.message}`)
    }

    const problems = []

    if (html.includes('{{') || html.includes('{%')) {
      problems.push('unrendered Nunjucks syntax')
    }

    const rootRelative = [...html.matchAll(/(?:href|src|action)="(\/(?!\/)[^"]*)"/g)]
      .map((match) => match[1])
      .filter((url) => !url.startsWith(baseUrl))

    if (rootRelative.length > 0) {
      problems.push(`root-relative URLs: ${[...new Set(rootRelative)].join(', ')}`)
    }

    if (problems.length > 0) {
      throw new Error(`Invalid output for ${spec.template}: ${problems.join('; ')}`)
    }

    const target = path.join(DIST, spec.output)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, html, 'utf8')
    rendered.push({ page: spec.route || 'index', target, bytes: Buffer.byteLength(html) })
  }

  // Route validation runs after rendering so that generated filter views count
  // as real destinations rather than assumptions about what the build will do.
  const routes = new Set()
  for (const spec of siteSpecs) routes.add(spec.route)
  const routeCatalogue = {
    has (route) {
      const pathname = String(route).split('?')[0].split('#')[0]
      if (pathname === '') return true
      if (routes.has(pathname)) return true
      return routeExists(pathname, generatedOutputs)
    }
  }

  validateJourneysAndScenarios({
    journeys: sources.journeys,
    scenarios: sources.scenarios,
    defects: sources.defects,
    controls: sources.controls,
    routes: routeCatalogue,
    generatedOutputs
  })

  return { rendered, searchablePages: siteContent.searchablePages }
}

function validateExerciseMarkup () {
  const read = (page) => fs.readFileSync(
    path.join(DIST, page === 'index' ? 'index.html' : `${page}/index.html`),
    'utf8'
  )

  const expectations = [
    {
      page: 'steps/start',
      name: 'two first-level headings',
      test: (html) => (html.match(/<h1/g) || []).length === 2
    },
    {
      page: 'steps/geese-liked',
      name: 'empty page title',
      test: (html) => /<title>\s*<\/title>/.test(html)
    },
    {
      page: 'steps/geese-liked',
      name: 'Continue button removed from tab order',
      test: (html) => /<button class="govuk-button" tabindex="-1">/.test(html)
    },
    {
      page: 'steps/goose-type',
      name: 'focusable ghost goose',
      test: (html) => /<p class="govuk-visually-hidden" tabindex="0">Ghost goose<\/p>/.test(html)
    },
    {
      page: 'steps/goose-type',
      name: 'placeholder used as instruction',
      test: (html) => /placeholder="Black spur-winged goose"/.test(html)
    },
    {
      page: 'steps/end',
      name: 'animated GIF without alt text',
      test: (html) => /<img src="[^"]*goose-celebration\.gif"\s*\/?>/.test(html)
    },
    {
      page: 'steps/check-your-answers',
      name: 'incorrect hidden Change-link text',
      test: (html) => html.includes('biscuits') && html.includes('cake')
    }
  ]

  for (const expectation of expectations) {
    if (!expectation.test(read(expectation.page))) {
      throw new Error(`Intentional exercise defect missing: ${expectation.name} (${expectation.page})`)
    }
  }
}

function writeSupportFiles () {
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '')
  fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n')

  const licence = path.join(ROOT, 'LICENCE.txt')
  if (fs.existsSync(licence)) {
    fs.copyFileSync(licence, path.join(DIST, 'LICENCE.txt'))
  }
}

function writeSiteData (sources, siteContent) {
  const { dataset, journeys, scenarios, defects, controls, fixtures, capability, aiTasks } = sources

  fs.mkdirSync(path.join(DIST, 'explore/data'), { recursive: true })
  writeJson(path.join(DIST, 'explore/data/observations.json'), dataset)
  fs.writeFileSync(path.join(DIST, 'explore/data/observations.csv'), toCsv(dataset))

  writeJson(path.join(DIST, 'journeys/manifest.json'), buildJourneyManifest({ journeys, base: baseUrl }))
  writeJson(path.join(DIST, 'scenarios/manifest.json'), buildScenarioManifest({ scenarios, base: baseUrl }))
  writeJson(path.join(DIST, 'manifests/evaluation.json'), buildEvaluationManifest({ capability: siteContent.capabilityWithLabels, scenarios }))
  writeJson(path.join(DIST, 'manifests/open-scans-capability.json'), capability)
  writeJson(path.join(DIST, 'manifests/ai-tasks.json'), aiTasks)
  writeJson(path.join(DIST, 'manifests/page-classifications.json'), sources.pageClassifications)

  const searchIndex = buildSearchIndex({
    pages: siteContent.searchablePages,
    defects,
    controls,
    journeys,
    scenarios,
    fixtures,
    dataset,
    base: baseUrl
  })
  writeJson(path.join(DIST, 'search-index.json'), searchIndex)

  return searchIndex
}

function validateOutput () {
  const required = [
    'public/stylesheets/unbranded.css',
    'public/stylesheets/site.css',
    'public/javascripts/application.js',
    'public/javascripts/goose-session.js',
    'public/javascripts/govuk-frontend.js',
    'public/javascripts/search.js',
    'public/javascripts/site.js',
    'public/images/favicon.ico',
    'public/images/apple-touch-icon.png',
    '.nojekyll',
    'search-index.json',
    'journeys/manifest.json',
    'scenarios/manifest.json',
    'manifests/evaluation.json',
    'explore/data/observations.csv'
  ]

  for (const file of required) {
    const full = path.join(DIST, file)
    if (!fs.existsSync(full)) {
      throw new Error(`Build output is missing a required file: ${file}`)
    }

    if (file !== '.nojekyll' && fs.statSync(full).size === 0) {
      throw new Error(`Build output contains an empty required file: ${file}`)
    }
  }

  if (!fs.existsSync(path.join(DIST, 'public/fonts'))) {
    throw new Error('Build output is missing GOV.UK Frontend fonts')
  }
}

function main () {
  fs.rmSync(DIST, { recursive: true, force: true })
  fs.mkdirSync(DIST, { recursive: true })

  const exerciseStyles = buildExerciseStyles()
  const siteStyles = buildSiteStyles()
  copyAssets()

  const sources = loadSiteSources(ROOT)
  const dataset = loadWildlifeDataset(ROOT)
  sources.dataset = dataset
  const siteContent = createSitePageSpecs(sources)

  const env = createEnvironment()
  const { rendered, searchablePages } = buildPages(env, sources, siteContent)

  validateExerciseMarkup()
  writeSupportFiles()
  const searchIndex = writeSiteData(sources, { ...siteContent, searchablePages })
  validateOutput()

  console.log(`Static build complete: ${rendered.length} pages, ${exerciseStyles.bytes + siteStyles.bytes} bytes of CSS`)
  console.log(`Shared shell images: ${searchablePages.length} searchable pages; ${searchIndex.counts.site} site entries, ${searchIndex.counts.reference} reference entries`)
  console.log(`Base URL: ${baseUrl}`)
  console.log(`Output: ${path.relative(ROOT, DIST)}/`)
}

try {
  main()
} catch (error) {
  console.error(`\nBuild failed: ${error.message}\n`)
  process.exitCode = 1
}

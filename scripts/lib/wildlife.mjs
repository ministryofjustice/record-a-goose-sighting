/**
 * Read-only helpers for the synthetic wildlife dataset.
 *
 * The dataset is generated once, committed, and consumed by the build. These
 * helpers never mutate it and never use the current date, so every build
 * produces the same aggregate values.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const DATASET_PATH = 'data/wildlife/dataset.json'

export function loadWildlifeDataset (root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, DATASET_PATH), 'utf8'))
}

export function isValidCount (observation) {
  return Number.isInteger(observation.count) && observation.count >= 0
}

export function filterObservations (observations, { year = null, speciesSlug = null, regionSlug = null } = {}) {
  return observations.filter((observation) => {
    if (year !== null && String(observation.year) !== String(year)) return false
    if (speciesSlug !== null && observation.speciesSlug !== speciesSlug) return false
    if (regionSlug !== null && observation.regionSlug !== regionSlug) return false
    return true
  })
}

export function sumCounts (observations) {
  return observations.reduce((total, observation) => total + (isValidCount(observation) ? observation.count : 0), 0)
}

export function monthlyTotals (observations, species) {
  const months = Array.from({ length: 12 }, () => 0)
  for (const observation of observations) {
    if (!isValidCount(observation)) continue
    months[observation.month - 1] += observation.count
  }
  return { name: species.name, slug: species.slug, values: months }
}

export function groupTotals (observations, key) {
  const totals = new Map()
  for (const observation of observations) {
    const label = observation[key]
    const current = totals.get(label) || { label, total: 0, records: 0, missing: 0 }
    current.records += 1
    if (isValidCount(observation)) current.total += observation.count
    else current.missing += 1
    totals.set(label, current)
  }
  return [...totals.values()].sort((first, second) => second.total - first.total || first.label.localeCompare(second.label))
}

export function summarise (observations) {
  const valid = observations.filter(isValidCount)
  const total = valid.reduce((sum, observation) => sum + observation.count, 0)
  const highest = valid.reduce((best, observation) => {
    if (!best || observation.count > best.count) return observation
    return best
  }, null)

  return {
    records: observations.length,
    validRecords: valid.length,
    missingRecords: observations.length - valid.length,
    zeroRecords: valid.filter((observation) => observation.count === 0).length,
    total,
    highest,
    average: valid.length === 0 ? null : Math.round((total / valid.length) * 10) / 10,
    bySpecies: groupTotals(observations, 'species'),
    byRegion: groupTotals(observations, 'region'),
    byYear: groupTotals(observations, 'year'),
    byVerification: groupTotals(observations, 'verificationStatus')
  }
}

export function monthlyBySpecies (observations, species) {
  const selected = species.filter((entry) => observations.some((observation) => observation.speciesSlug === entry.slug))
  return selected.map((entry) => monthlyTotals(
    observations.filter((observation) => observation.speciesSlug === entry.slug),
    entry
  ))
}

export function formatNumber (value) {
  if (value === null || value === undefined) return 'Not recorded'
  return new Intl.NumberFormat('en-CA').format(value)
}

export function formatPercent (value) {
  if (value === null || value === undefined) return 'Not available'
  return `${Math.round(value * 1000) / 10}%`
}

export function toCsv (dataset) {
  const columns = ['id', 'species', 'speciesSlug', 'date', 'year', 'month', 'monthName', 'count', 'region', 'regionSlug', 'habitat', 'latitude', 'longitude', 'verificationStatus', 'surveyMethod']
  const escape = (value) => {
    if (value === null || value === undefined) return ''
    const text = String(value)
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
  }
  const rows = dataset.observations.map((observation) => [
    observation.id,
    observation.species,
    observation.speciesSlug,
    observation.date,
    observation.year,
    observation.month,
    observation.monthName,
    observation.count,
    observation.region,
    observation.regionSlug,
    observation.habitat,
    observation.location.latitude,
    observation.location.longitude,
    observation.verificationStatus,
    observation.surveyMethod
  ].map(escape).join(','))

  return [columns.join(','), ...rows, ''].join('\n')
}

/**
 * Builds the known-controls registry.
 *
 * Curated controls are authoritative files under `data/controls/`. ACT
 * conforming examples are derived from `services/lab/fixtures.json`, and
 * comparison controls are derived from `data/known-defects.json`. Nothing is
 * duplicated by hand, and conforming controls are never added to the defect
 * registry or its counts.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

export const CONTROL_DIRECTORY = 'data/controls'
export const REGISTRY_PATH = 'data/known-controls.json'
export const MARKDOWN_PATH = 'docs/KNOWN-CONTROLS.md'
export const SCHEMA_PATH = 'data/schemas/known-controls.schema.json'
export const MANIFEST_PATH = 'dist-lab/controls/manifest.json'
export const CATALOGUE_PATH = 'dist-lab/controls/index.html'
export const PUBLISHED_JSON_PATH = 'dist-lab/controls/known-controls.json'
export const PUBLISHED_SCHEMA_PATH = 'dist-lab/controls/known-controls.schema.json'

export const RESOURCES_PATH = 'data/resources.json'
export const FIXTURE_MANIFEST = 'services/lab/fixtures.json'
export const DEFECT_REGISTRY = 'data/known-defects.json'

export const REGISTRY_VERSION = 'known-controls/1'

export function readJson (root, relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'))
}

export function sha256File (root, relativePath) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(path.join(root, relativePath)))
    .digest('hex')
}

function sortedEntries (object) {
  return Object.fromEntries(Object.entries(object).sort(([first], [second]) => first.localeCompare(second)))
}

function countBy (items, select) {
  const counts = {}
  for (const item of items) {
    for (const value of select(item)) counts[value] = (counts[value] || 0) + 1
  }
  return sortedEntries(counts)
}

function sourcePageExists (root, record) {
  const pathname = record.url.split('?')[0].split('#')[0]
  if (pathname === '') return true

  if (record.service === 'goose') {
    return fs.existsSync(path.join(root, 'app/views', pathname.replace(/\/$/, '.html')))
  }

  if (pathname.endsWith('.html')) {
    return fs.existsSync(path.join(root, 'services', pathname)) ||
      fs.existsSync(path.join(root, 'app/views', pathname))
  }

  const normalised = pathname.endsWith('/') ? pathname : `${pathname}/`

  return fs.existsSync(path.join(root, 'services', normalised, 'index.html')) ||
    fs.existsSync(path.join(root, 'app/views', normalised, 'index.html')) ||
    fs.existsSync(path.join(root, 'app/views', `${normalised.replace(/\/$/, '')}.html`))
}

function controlFiles (root) {
  const directory = path.join(root, CONTROL_DIRECTORY)
  if (!fs.existsSync(directory)) return []
  return fs.readdirSync(directory)
    .filter((file) => file.endsWith('.json'))
    .sort()
}

function actExamples (manifest) {
  return manifest.cases
    .filter((entry) => entry.expected === 'passed' || entry.expected === 'inapplicable')
    .map((entry) => ({
      id: `act-${entry.id}`,
      title: entry.title,
      service: entry.service,
      url: entry.urlPath,
      ruleId: entry.act.ruleId,
      ruleName: entry.act.ruleName,
      outcome: entry.expected,
      review: entry.review,
      fixtureId: entry.id,
      target: entry.target?.selector || (entry.target?.scope === 'document' ? 'document' : null)
    }))
    .sort((first, second) => first.id.localeCompare(second.id))
}

function comparisonControls (defects) {
  const controls = []

  for (const defect of defects) {
    if (defect.controlFixtureId) {
      controls.push({
        id: `control-${defect.id}-fixture`,
        defectId: defect.id,
        defectTitle: defect.title,
        purpose: 'comparison-control-fixture',
        selector: null,
        note: `Separate comparison fixture: ${defect.controlFixtureId}`,
        url: 'lab/catalogue/'
      })
    }

    let index = 0
    for (const element of defect.relatedElements || []) {
      if (element.purpose !== 'comparison-control') continue
      index += 1
      controls.push({
        id: `control-${defect.id}-${index}`,
        defectId: defect.id,
        defectTitle: defect.title,
        purpose: element.purpose,
        selector: element.css || element.role || null,
        note: element.note || null,
        url: `defects/#defect-${defect.id}`
      })
    }
  }

  return controls.sort((first, second) => first.id.localeCompare(second.id))
}

function buildCounts (controls, examples, comparisons) {
  const outcomes = [
    ...controls.flatMap((control) => control.expectations.map((expectation) => expectation.outcome)),
    ...examples.map((example) => example.outcome)
  ]

  return {
    curated: controls.length,
    actExamples: examples.length,
    comparisonControls: comparisons.length,
    byKind: countBy(controls, (control) => [control.kind]),
    byService: countBy([...controls, ...examples], (item) => [item.service]),
    byOutcome: countBy(outcomes, (outcome) => [outcome])
  }
}

export function buildControls (root = ROOT) {
  const errors = []
  const files = controlFiles(root)
  const controls = []

  for (const file of files) {
    const relative = `${CONTROL_DIRECTORY}/${file}`
    const raw = readJson(root, relative)
    const record = {
      ...raw,
      provenance: {
        origin: 'curated',
        derivedFrom: [relative],
        note: 'Hand-authored control record. Its expectations are hypotheses until independently reviewed.'
      }
    }
    if (`${record.id}.json` !== file) {
      errors.push(`${relative}: record id "${record.id}" does not match the file name`)
    }
    controls.push(record)
  }

  const manifest = readJson(root, FIXTURE_MANIFEST)
  const defects = readJson(root, DEFECT_REGISTRY).defects
  const examples = actExamples(manifest)
  const comparisons = comparisonControls(defects)

  const ids = new Set()
  for (const item of [...controls, ...examples, ...comparisons]) {
    if (ids.has(item.id)) errors.push(`duplicate control identifier: ${item.id}`)
    ids.add(item.id)
  }

  controls.sort((first, second) => first.id.localeCompare(second.id))

  const sourceFiles = [
    ...files.map((file) => ({
      path: `${CONTROL_DIRECTORY}/${file}`,
      kind: 'control-record',
      description: 'Hand-authored conforming control or false-positive candidate.'
    })),
    {
      path: RESOURCES_PATH,
      kind: 'resource-catalogue',
      description: 'Authoritative external resource catalogue used by the resources page.'
    },
    {
      path: FIXTURE_MANIFEST,
      kind: 'act-fixture-manifest',
      description: 'ACT fixture manifest; passed and inapplicable cases become derived conforming examples.'
    },
    {
      path: DEFECT_REGISTRY,
      kind: 'defect-registry',
      description: 'Generated defect registry; comparison-control relationships are derived from it, not re-entered.'
    },
    {
      path: SCHEMA_PATH,
      kind: 'schema',
      description: 'JSON Schema for this control registry.'
    }
  ]

  const sources = sourceFiles.map((source) => ({
    ...source,
    sha256: sha256File(root, source.path)
  }))

  const registry = {
    schemaVersion: REGISTRY_VERSION,
    description: 'Canonical machine-readable registry of curated conforming controls, false-positive candidates, derived ACT conforming examples and comparison controls. Generated from authoritative records; not a defect list and not a conformance claim.',
    generatedBy: 'npm run controls:generate',
    sources,
    counts: buildCounts(controls, examples, comparisons),
    controls,
    actExamples: examples,
    comparisonControls: comparisons
  }

  return { registry, errors, files, manifest, defects }
}

export function validateControls (registry, root = ROOT) {
  const errors = []
  const ids = new Set()
  for (const control of registry.controls) {
    if (ids.has(control.id)) errors.push(`duplicate control id: ${control.id}`)
    ids.add(control.id)

    if (!sourcePageExists(root, control)) {
      errors.push(`${control.id}: url "${control.url}" does not resolve to a source page`)
    }

    if (!control.locators.some((locator) => locator.type !== 'document-scope')) {
      errors.push(`${control.id}: a control needs at least one resolvable locator`)
    }

    for (const locator of control.locators) {
      if (['css', 'xpath', 'id', 'text'].includes(locator.type) && !locator.value) {
        errors.push(`${control.id}: locator ${locator.type} needs a value`)
      }
      if (locator.type === 'role' && !locator.role) {
        errors.push(`${control.id}: role locator needs a role`)
      }
    }

    if (control.kind === 'conforming-control' && !control.expectations.some((expectation) => ['passed', 'inapplicable'].includes(expectation.outcome))) {
      errors.push(`${control.id}: a conforming control must have a passed or inapplicable expectation`)
    }

    if (control.reviewStatus.lifecycle === 'reviewed' && control.reviewStatus.dimensions.independentReview !== 'reviewed') {
      errors.push(`${control.id}: a reviewed lifecycle needs an independent review dimension`)
    }

    for (const observation of control.observations) {
      if (observation.reviewStatus === 'confirmed-false-positive') {
        if (!observation.reviewer || !observation.reviewDate || !observation.evidence || !observation.retestEvidence) {
          errors.push(`${control.id}/${observation.id}: a confirmed false positive needs reviewer, review date, evidence and retest evidence`)
        }
        if (control.reviewStatus.dimensions.independentReview !== 'reviewed') {
          errors.push(`${control.id}/${observation.id}: a confirmed false positive needs an independent control review`)
        }
      }
    }
  }

  if (registry.counts.curated !== registry.controls.length) {
    errors.push('counts.curated does not match controls.length')
  }
  if (registry.counts.actExamples !== registry.actExamples.length) {
    errors.push('counts.actExamples does not match actExamples.length')
  }
  if (registry.counts.comparisonControls !== registry.comparisonControls.length) {
    errors.push('counts.comparisonControls does not match comparisonControls.length')
  }

  const expectedExamples = actExamples(readJson(root, FIXTURE_MANIFEST))
  if (JSON.stringify(registry.actExamples) !== JSON.stringify(expectedExamples)) {
    errors.push('derived ACT examples are out of date with the fixture manifest')
  }

  const expectedComparisons = comparisonControls(readJson(root, DEFECT_REGISTRY).defects)
  if (JSON.stringify(registry.comparisonControls) !== JSON.stringify(expectedComparisons)) {
    errors.push('derived comparison controls are out of date with the defect registry')
  }

  return errors
}

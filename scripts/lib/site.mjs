/**
 * Shared site-shell helpers: authoritative navigation, published manifests,
 * and the two-scope static search index.
 *
 * Everything here is build-time only. No network request, third-party search
 * service or client-side index is required for a result to be useful.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export const NAVIGATION_PATH = 'data/site/navigation.json'
export const JOURNEYS_PATH = 'data/journeys/journeys.json'
export const SCENARIOS_PATH = 'data/scenarios/scenarios.json'
export const PAGE_CLASSIFICATIONS_PATH = 'data/site/page-classifications.json'
export const CAPABILITY_PATH = 'data/evaluation/open-scans-capability.json'
export const AI_TASKS_PATH = 'data/evaluation/ai-tasks.json'

export function readJson (root, relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'))
}

export function loadSiteSources (root = ROOT) {
  return {
    navigation: readJson(root, NAVIGATION_PATH),
    journeys: readJson(root, JOURNEYS_PATH),
    scenarios: readJson(root, SCENARIOS_PATH),
    pageClassifications: readJson(root, PAGE_CLASSIFICATIONS_PATH),
    capability: readJson(root, CAPABILITY_PATH),
    aiTasks: readJson(root, AI_TASKS_PATH),
    defects: readJson(root, 'data/known-defects.json'),
    controls: readJson(root, 'data/known-controls.json'),
    fixtures: readJson(root, 'services/lab/fixtures.json'),
    dataset: readJson(root, 'data/wildlife/dataset.json')
  }
}

export function normalizeBase (value) {
  const inner = String(value || '/').replace(/^\/+|\/+$/g, '')
  return inner === '' ? '/' : `/${inner}/`
}

export function siteUrl (base, route = '') {
  return normalizeBase(base) + String(route).replace(/^\/+/, '')
}

function sectionOf (route) {
  return String(route).replace(/^\/+/, '').split('/')[0]
}

export function isCurrentRoute (itemPath, route) {
  const item = String(itemPath).replace(/^\/+|\/+$/g, '')
  const current = String(route).replace(/^\/+|\/+$/g, '')
  if (item === '') return current === ''
  return current === item || current.startsWith(`${item}/`)
}

export function buildNavigation (navigation, base, route) {
  const decorate = (item) => ({
    ...item,
    href: siteUrl(base, item.path),
    current: isCurrentRoute(item.path, route)
  })

  return {
    primary: navigation.primary.map(decorate),
    utility: navigation.utility.map(decorate),
    footer: navigation.footer.map(decorate)
  }
}

export function resolveRoute (base, route) {
  return siteUrl(base, route)
}

export function buildJourneyManifest ({ journeys, base }) {
  const entries = journeys.journeys.map((journey) => ({
    ...journey,
    url: siteUrl(base, `journeys/${journey.slug}/`),
    entryPointUrl: siteUrl(base, journey.entryPoint),
    stepCount: journey.steps.length,
    steps: journey.steps.map((step) => ({
      ...step,
      url: siteUrl(base, step.route)
    }))
  }))

  return {
    schemaVersion: 'journeys-published/1',
    sourceSchemaVersion: journeys.schemaVersion,
    generatedBy: 'npm run build',
    description: journeys.description,
    counts: {
      journeys: entries.length,
      steps: entries.reduce((total, journey) => total + journey.steps.length, 0)
    },
    journeys: entries
  }
}

export function buildScenarioManifest ({ scenarios, base }) {
  return {
    schemaVersion: 'scenarios-published/1',
    sourceSchemaVersion: scenarios.schemaVersion,
    generatedBy: 'npm run build',
    description: scenarios.description,
    counts: {
      scenarios: scenarios.scenarios.length,
      baseline: scenarios.scenarios.filter((scenario) => scenario.baseline).length,
      rotating: scenarios.scenarios.filter((scenario) => scenario.rotation).length
    },
    scenarios: scenarios.scenarios.map((scenario) => ({
      ...scenario,
      targets: scenario.targets.map((target) => siteUrl(base, target))
    }))
  }
}

export function buildEvaluationManifest ({ capability, scenarios }) {
  return {
    schemaVersion: 'evaluation-manifest/1',
    generatedBy: 'npm run build',
    description: 'Reference expectations and capability mapping. Observed results are owned by Open Scans and are not published here unless they exist as separate evidence.',
    observedResults: null,
    observationNote: 'No independent Open Scans run has been imported into this repository. The absence of results is not evidence that any defect is absent.',
    capability,
    scenarioCounts: {
      total: scenarios.scenarios.length,
      baseline: scenarios.scenarios.filter((scenario) => scenario.baseline).length,
      rotating: scenarios.scenarios.filter((scenario) => scenario.rotation).length
    }
  }
}

function countBy (items, select) {
  const counts = {}
  for (const item of items) counts[select(item)] = (counts[select(item)] || 0) + 1
  return Object.fromEntries(Object.entries(counts).sort(([first], [second]) => first.localeCompare(second)))
}

/**
 * Build the static search index. `pages` is the build's page catalogue; the
 * remaining entries come from the authoritative registries, not a second
 * hand-maintained list.
 */
export function buildSearchIndex ({ pages, defects, controls, journeys, scenarios, fixtures, dataset, base }) {
  const entries = []

  for (const page of pages) {
    entries.push({
      id: `page:${page.route || 'home'}`,
      scope: 'site',
      type: page.type || 'page',
      title: page.title,
      summary: page.summary || '',
      path: siteUrl(base, page.route),
      section: page.section || sectionOf(page.route) || 'Home',
      identifiers: page.identifiers || [],
      keywords: page.keywords || []
    })
  }

  for (const journey of journeys.journeys) {
    entries.push({
      id: `journey:${journey.id}`,
      scope: 'site',
      type: 'journey',
      title: `${journey.id} — ${journey.title}`,
      summary: journey.objective,
      path: siteUrl(base, `journeys/${journey.slug}/`),
      section: 'User journeys',
      identifiers: [journey.id, ...journey.steps.map((step) => step.id)],
      keywords: [...journey.technologies, ...journey.scenarioRefs]
    })
  }

  for (const journey of journeys.journeys) {
    entries.push({
      id: `journey-reference:${journey.id}`,
      scope: 'reference',
      type: 'journey',
      title: `${journey.id} — ${journey.title}`,
      summary: 'Journey and step identifiers in the research reference.',
      path: siteUrl(base, 'journeys/reference/'),
      section: 'User journeys',
      identifiers: [journey.id, ...journey.steps.map((step) => step.id)],
      keywords: ['journey', 'step', ...journey.technologies]
    })
  }

  for (const species of dataset.species) {
    entries.push({
      id: `species:${species.slug}`,
      scope: 'site',
      type: 'species',
      title: species.name,
      summary: species.summary,
      path: siteUrl(base, 'explore/species/'),
      section: 'Explore',
      identifiers: [species.slug, species.scientificName],
      keywords: ['species', 'wildlife', species.scientificName]
    })
  }

  for (const region of dataset.regions) {
    entries.push({
      id: `region:${region.slug}`,
      scope: 'site',
      type: 'region',
      title: region.name,
      summary: region.summary,
      path: siteUrl(base, `explore/map/region/${region.slug}/`),
      section: 'Explore',
      identifiers: [region.slug],
      keywords: ['map', 'region', region.habitat]
    })
  }

  for (const defect of defects.defects) {
    entries.push({
      id: `defect:${defect.id}`,
      scope: 'reference',
      type: 'defect',
      title: `${defect.id} — ${defect.title}`,
      summary: `${defect.service} · ${defect.classification} · ${defect.category}`,
      path: siteUrl(base, `defects/#defect-${defect.id}`),
      section: 'Known defects',
      identifiers: [defect.id, ...(defect.aliases || []), defect.fingerprint?.value, defect.fingerprint?.displayId, defect.fingerprint?.pattern?.value, defect.fingerprint?.pattern?.displayId].filter(Boolean),
      keywords: [
        defect.service,
        defect.category,
        defect.classification,
        ...defect.affectedCapabilities,
        ...defect.wcag.map((mapping) => mapping.criterion),
        ...defect.actRules.map((rule) => rule.ruleId || rule)
      ].filter(Boolean)
    })
  }

  for (const control of controls.controls) {
    entries.push({
      id: `control:${control.id}`,
      scope: 'reference',
      type: 'control',
      title: `${control.id} — ${control.title}`,
      summary: `${control.service} · ${control.kind}`,
      path: siteUrl(base, 'controls/#control-' + control.id),
      section: 'Conforming controls',
      identifiers: [control.id],
      keywords: [control.service, control.kind, ...control.expectations.map((expectation) => expectation.criterion)]
    })
  }

  for (const scenario of scenarios.scenarios) {
    entries.push({
      id: `scenario:${scenario.id}`,
      scope: 'reference',
      type: 'scenario',
      title: `${scenario.id} — ${scenario.title}`,
      summary: scenario.purpose,
      path: siteUrl(base, `reference/scenarios/#${scenario.id}`),
      section: 'Scenarios',
      identifiers: [scenario.id],
      keywords: [scenario.conditions.browser, scenario.conditions.colorScheme, ...scenario.expectedDefectRefs]
    })
  }

  for (const fixture of fixtures.cases) {
    entries.push({
      id: `fixture:${fixture.id}`,
      scope: 'reference',
      type: 'fixture',
      title: `${fixture.id} — ${fixture.title}`,
      summary: `${fixture.act?.ruleId || 'no ACT rule'} · expected ${fixture.expected || 'not run'}`,
      path: siteUrl(base, 'lab/catalogue/'),
      section: 'Fixtures',
      identifiers: [fixture.id, fixture.act?.ruleId].filter(Boolean),
      keywords: [fixture.framework, fixture.act?.ruleName, fixture.expected].filter(Boolean)
    })
  }

  return {
    schemaVersion: 'search-index/1',
    generatedBy: 'npm run build',
    scopes: {
      site: 'Explore the website',
      reference: 'Search research references and known answers'
    },
    counts: {
      site: entries.filter((entry) => entry.scope === 'site').length,
      reference: entries.filter((entry) => entry.scope === 'reference').length,
      byType: countBy(entries, (entry) => entry.type)
    },
    entries
  }
}

export function buildStaticSiteIndex (pages, base) {
  const groups = new Map()
  for (const page of pages) {
    const section = page.section || 'Other'
    if (!groups.has(section)) groups.set(section, [])
    groups.get(section).push(page)
  }
  return [...groups.entries()].map(([section, items]) => ({
    section,
    items: items.sort((first, second) => first.title.localeCompare(second.title)).map((page) => ({
      title: page.title,
      href: siteUrl(base, page.route),
      summary: page.summary || ''
    }))
  }))
}

export function writeJson (target, value) {
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`)
}

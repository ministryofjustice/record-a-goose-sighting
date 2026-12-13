import { test, expect } from '@playwright/test'

test.describe('journey catalogue and published manifests', () => {
  test('publishes a validated journey manifest with stable identifiers', async ({ request }) => {
    const response = await request.get('journeys/manifest.json')
    expect(response.status()).toBe(200)
    const manifest = await response.json()

    expect(manifest.schemaVersion).toBe('journeys-published/1')
    expect(manifest.counts.journeys).toBe(manifest.journeys.length)
    expect(manifest.counts.steps).toBe(manifest.journeys.reduce((total, journey) => total + journey.steps.length, 0))
    expect(manifest.journeys.map((journey) => journey.id)).toEqual([
      'JRN-001', 'JRN-002', 'JRN-003', 'JRN-004', 'JRN-005', 'JRN-006'
    ])

    const stepIds = manifest.journeys.flatMap((journey) => journey.steps.map((step) => step.id))
    expect(new Set(stepIds).size).toBe(stepIds.length)
  })

  test('every declared defect and control reference resolves', async ({ request }) => {
    const [manifest, defects, controls] = await Promise.all([
      (await request.get('journeys/manifest.json')).json(),
      (await request.get('defects/known-defects.json')).json(),
      (await request.get('controls/known-controls.json')).json()
    ])

    const defectIds = new Set(defects.defects.map((defect) => defect.id))
    const controlIds = new Set(controls.controls.map((control) => control.id))

    for (const journey of manifest.journeys) {
      for (const step of journey.steps) {
        for (const ref of step.defectRefs) expect(defectIds.has(ref), `${step.id}: ${ref}`).toBe(true)
        for (const ref of step.controlRefs) expect(controlIds.has(ref), `${step.id}: ${ref}`).toBe(true)
      }
    }
  })

  test('lists every journey and generates a public instruction page', async ({ page, request }) => {
    const manifest = await (await request.get('journeys/manifest.json')).json()
    await page.goto('journeys/')

    await expect(page.getByRole('heading', { level: 1, name: 'User journeys' })).toBeVisible()
    for (const journey of manifest.journeys) {
      await expect(page.getByRole('link', { name: `Read the task instructions for ${journey.title}` })).toBeVisible()
    }

    await page.getByRole('link', { name: 'Read the task instructions for Report a goose sighting' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Report a goose sighting' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Task instructions' })).toBeVisible()
    await expect(page.getByText('JRN-001-S01')).toBeVisible()
    await expect(page.getByText('JRN-001-S06')).toBeVisible()
  })

  test('keeps known defect identifiers out of the public instruction page', async ({ page }) => {
    await page.goto('journeys/report-a-goose-sighting/')
    await expect(page.getByText('geese-tabindex')).toHaveCount(0)
    await expect(page.getByText('start-focus-style')).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'research reference' })).toBeVisible()
  })

  test('publishes the research reference with identifiers and references', async ({ page }) => {
    await page.goto('journeys/reference/')

    await expect(page.getByRole('heading', { level: 1, name: 'Journey research reference' })).toBeVisible()
    await expect(page.getByText('JRN-001-S01')).toBeVisible()
    await expect(page.getByText('geese-tabindex')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Journey manifest', exact: true })).toBeVisible()
  })

  test('publishes scenarios with resolvable references and no observed-result claim', async ({ request }) => {
    const [scenarios, defects, controls, evaluation] = await Promise.all([
      (await request.get('scenarios/manifest.json')).json(),
      (await request.get('defects/known-defects.json')).json(),
      (await request.get('controls/known-controls.json')).json(),
      (await request.get('manifests/evaluation.json')).json()
    ])

    expect(scenarios.schemaVersion).toBe('scenarios-published/1')
    expect(scenarios.counts.scenarios).toBe(15)
    expect(scenarios.counts.baseline).toBe(1)

    const defectIds = new Set(defects.defects.map((defect) => defect.id))
    const controlIds = new Set(controls.controls.map((control) => control.id))

    for (const scenario of scenarios.scenarios) {
      for (const ref of scenario.expectedDefectRefs) expect(defectIds.has(ref), `${scenario.id}: ${ref}`).toBe(true)
      for (const ref of scenario.expectedControlRefs) expect(controlIds.has(ref), `${scenario.id}: ${ref}`).toBe(true)
    }

    expect(evaluation.observedResults).toBeNull()
    expect(evaluation.observationNote).toContain('No independent Open Scans run')
  })

  test('does not present unobserved results as history', async ({ page }) => {
    await page.goto('results/')
    await expect(page.getByText('No independent Open Scans run has been imported.')).toBeVisible()
    await expect(page.getByText('Why there is no detection rate yet')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Capability mapping' })).toBeVisible()
  })
})

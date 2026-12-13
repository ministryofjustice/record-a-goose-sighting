import { test, expect } from '@playwright/test'

test.describe('controlled visualisation experiments', () => {
  test('preserves the colour-only series defect and its comparison control', async ({ page }) => {
    await page.goto('explore/experiments/colour-only/')

    const defectDashes = await page.locator('#chart-a polyline.chart-line').evaluateAll((lines) =>
      lines.map((line) => line.getAttribute('stroke-dasharray'))
    )
    expect(defectDashes).toEqual([null, null])
    await expect(page.locator('#chart-a .chart-end-label')).toHaveCount(0)
    const defectMarkers = await page.locator('#chart-a .chart-marker').evaluateAll((markers) =>
      [...new Set(markers.map((marker) => marker.tagName.toLowerCase()))]
    )
    expect(defectMarkers).toEqual(['circle'])

    const controlDashes = await page.locator('#chart-b polyline.chart-line').evaluateAll((lines) =>
      lines.map((line) => line.getAttribute('stroke-dasharray'))
    )
    expect(new Set(controlDashes).size).toBe(2)
    await expect(page.locator('#chart-b .chart-end-label')).toHaveCount(2)
    await expect(page.locator('#chart-b rect.chart-marker')).toHaveCount(12)
  })

  test('preserves the missing chart name and the named comparison control', async ({ page }) => {
    await page.goto('explore/experiments/missing-name/')

    const defect = page.locator('#chart-a svg')
    expect(await defect.getAttribute('role')).toBeNull()
    await expect(page.locator('#chart-a title')).toHaveCount(0)
    await expect(page.locator('#chart-a desc')).toHaveCount(0)

    const control = page.locator('#chart-b svg')
    expect(await control.getAttribute('role')).toBe('img')
    await expect(page.locator('#chart-b title')).toHaveCount(1)
    await expect(page.locator('#chart-b desc')).toHaveCount(1)
    await expect(page.getByRole('img', { name: /chart B/i })).toBeVisible()
  })

  test('preserves hover-only values and the non-hover comparison control', async ({ page }) => {
    await page.goto('explore/experiments/hover-only/')

    await expect(page.locator('#chart-a table')).toHaveCount(0)
    await expect(page.locator('#chart-a circle.chart-point--hover')).toHaveCount(24)
    const focusablePoints = await page.locator('#chart-a circle.chart-point--hover').evaluateAll((points) =>
      points.filter((point) => point.hasAttribute('tabindex')).length
    )
    expect(focusablePoints).toBe(0)

    await expect(page.getByRole('table', { name: /chart B/i })).toBeVisible()
    await expect(page.locator('#chart-b .chart-value-label')).toHaveCount(0)
  })

  test('preserves the truncated axis and the zero-baseline control', async ({ page }) => {
    await page.goto('explore/experiments/misleading-axis/')

    await expect(page.locator('#chart-a .goose-chart-axis-note')).toHaveCount(0)
    const firstTick = await page.locator('#chart-a .chart-axis-label').first().textContent()
    expect(Number(firstTick.replaceAll(',', ''))).toBeGreaterThan(0)

    await expect(page.locator('#chart-b .goose-chart-axis-note')).toContainText('starts at zero')
    const firstTickControl = await page.locator('#chart-b .chart-axis-label').first().textContent()
    expect(firstTickControl.trim()).toBe('0')
  })

  test('registers each declared defect and comparison control', async ({ request }) => {
    const [defects, controls] = await Promise.all([
      (await request.get('defects/known-defects.json')).json(),
      (await request.get('controls/known-controls.json')).json()
    ])

    const expectedDefects = [
      'visualisation-colour-only-series',
      'visualisation-chart-name-missing',
      'visualisation-hover-only-values',
      'visualisation-axis-misleading'
    ]
    const expectedControls = [
      'visualisation-accessible-baseline',
      'visualisation-colour-comparison-control',
      'visualisation-name-comparison-control',
      'visualisation-hover-comparison-control',
      'visualisation-axis-comparison-control'
    ]

    for (const id of expectedDefects) expect(defects.defects.some((defect) => defect.id === id), id).toBe(true)
    for (const id of expectedControls) expect(controls.controls.some((control) => control.id === id), id).toBe(true)
  })

  test('does not expose the answer on the experiment page', async ({ page }) => {
    await page.goto('explore/experiments/colour-only/')
    await expect(page.getByText('visualisation-colour-only-series')).toHaveCount(0)
    await expect(page.getByText('Chart A is the defective variant')).toHaveCount(0)
    await expect(page.getByRole('link', { name: /known defect catalogue/i })).toBeVisible()
  })
})

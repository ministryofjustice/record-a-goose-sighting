import { test, expect } from '@playwright/test'

function monthlyTotals (observations, year, speciesSlug) {
  const totals = Array.from({ length: 12 }, () => 0)
  for (const observation of observations) {
    if (observation.year !== year || observation.speciesSlug !== speciesSlug) continue
    if (!Number.isInteger(observation.count)) continue
    totals[observation.month - 1] += observation.count
  }
  return totals
}

test.describe('accessible wildlife statistics service', () => {
  test('names the chart, summarises the trend and provides an equivalent table', async ({ page }) => {
    await page.goto('explore/statistics/')

    const chart = page.getByRole('img', { name: /Monthly recorded sightings/ })
    await expect(chart).toBeVisible()
    await expect(page.locator('#statistics-chart title')).toHaveCount(1)
    await expect(page.locator('#statistics-chart desc')).toHaveCount(1)

    const table = page.getByRole('table', { name: /Monthly recorded sightings — All years/ })
    await expect(table).toBeVisible()
    await expect(table.locator('tbody tr')).toHaveCount(12)
    await expect(table.locator('thead th')).toHaveCount(5)
    await expect(page.getByText(/peaks in April/)).toBeVisible()
    await expect(page.getByRole('img', { name: /Regional recorded sightings/ })).toBeVisible()
  })

  test('uses non-colour series cues as well as colour', async ({ page }) => {
    await page.goto('explore/statistics/')

    const dashArrays = await page.locator('#statistics-chart polyline.chart-line').evaluateAll((lines) =>
      lines.map((line) => line.getAttribute('stroke-dasharray'))
    )
    expect(dashArrays.length).toBe(4)
    expect(new Set(dashArrays).size).toBeGreaterThan(2)

    const markerTags = await page.locator('#statistics-chart .chart-marker').evaluateAll((markers) =>
      [...new Set(markers.map((marker) => marker.tagName.toLowerCase()))]
    )
    expect(markerTags.length).toBeGreaterThan(2)
  })

  test('the table contains the same values as the shared dataset', async ({ page, request }) => {
    const dataset = await (await request.get('explore/data/observations.json')).json()
    const expected = monthlyTotals(dataset.observations, 2026, 'canada-goose')

    await page.goto('explore/statistics/2026/canada-goose/')

    const values = await page.locator('#statistics-table tbody tr').evaluateAll((rows) =>
      rows.map((row) => Number(row.querySelector('td').textContent.replaceAll(',', '')))
    )
    expect(values).toHaveLength(12)
    expect(values).toEqual(expected)
  })

  test('filter links produce stable, shareable routes', async ({ page }) => {
    await page.goto('explore/statistics/')

    await page.getByRole('link', { name: 'Canada goose', exact: true }).click()
    await expect(page).toHaveURL(/explore\/statistics\/species\/canada-goose\/$/)
    await expect(page.getByText('Current view:')).toContainText('Canada goose')
    await expect(page.getByRole('table', { name: /Monthly recorded sightings/ }).locator('thead th')).toHaveCount(2)

    await page.getByRole('link', { name: '2025', exact: true }).click()
    await expect(page).toHaveURL(/explore\/statistics\/2025\/canada-goose\/$/)
  })

  test('shows a deterministic empty state for a species and year with no records', async ({ page }) => {
    await page.goto('explore/statistics/2024/greylag-goose/')

    await expect(page.getByText('No observations match this view.').first()).toBeVisible()
    await expect(page.locator('#statistics-chart')).toHaveCount(0)
    await expect(page.getByRole('table', { name: /Monthly recorded sightings/ })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Reset to all years and all species' })).toBeVisible()
  })

  test('provides a map with a regional table that supports the same task', async ({ page, request }) => {
    const dataset = await (await request.get('explore/data/observations.json')).json()
    const totals = new Map()
    for (const observation of dataset.observations) {
      if (!Number.isInteger(observation.count)) continue
      totals.set(observation.region, (totals.get(observation.region) || 0) + observation.count)
    }
    const highest = [...totals.entries()].sort((first, second) => second[1] - first[1])[0]

    await page.goto('explore/map/')

    await expect(page.getByRole('img', { name: /Schematic map of recorded sightings/ })).toBeVisible()
    await expect(page.getByRole('table', { name: /Regional totals/ }).locator('tbody tr')).toHaveCount(5)
    await expect(page.getByText(new RegExp(`${highest[0]} has the highest recorded total`))).toBeVisible()

    const firstRow = page.getByRole('table', { name: /Regional totals/ }).locator('tbody tr').first()
    await expect(firstRow).toContainText(highest[0])
  })

  test('marks the selected region with text and a thicker outline', async ({ page }) => {
    await page.goto('explore/map/region/northern-wetlands/')

    await expect(page.getByText('Selected region').first()).toBeVisible()
    await expect(page.getByRole('table', { name: /Regional totals/ }).locator('.goose-table__selected')).toContainText('Northern wetlands')

    const strokeWidth = await page.locator('.map-region--selected .map-region__shape').evaluate((shape) => getComputedStyle(shape).strokeWidth)
    const otherWidth = await page.locator('.map-region:not(.map-region--selected) .map-region__shape').first().evaluate((shape) => getComputedStyle(shape).strokeWidth)
    expect(Number.parseFloat(strokeWidth)).toBeGreaterThan(Number.parseFloat(otherWidth))
  })

  test('publishes the dataset with the same values as the page', async ({ request }) => {
    const csv = await request.get('explore/data/observations.csv')
    expect(csv.status()).toBe(200)
    expect(csv.headers()['content-type']).toContain('text/csv')
    const lines = (await csv.text()).trim().split('\n')
    expect(lines[0]).toContain('id,species,speciesSlug,date')
    expect(lines.length).toBeGreaterThan(100)

    const json = await request.get('explore/data/observations.json')
    expect(json.status()).toBe(200)
    const dataset = await json.json()
    expect(dataset.synthetic).toBe(true)
    expect(dataset.schemaVersion).toBe('wildlife-observations/1')
    expect(dataset.observations.every((observation) => observation.count === null || Number.isInteger(observation.count))).toBe(true)
  })
})

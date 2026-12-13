import { test, expect } from '@playwright/test'

import { axeViolations } from './support/axe.js'

async function search (page, query, { scope = 'site' } = {}) {
  await page.getByRole('radio', { name: new RegExp(scope === 'site' ? 'Explore the website' : 'research references') }).check()
  await page.getByRole('searchbox', { name: 'Search terms or identifier' }).fill(query)
  await page.getByRole('button', { name: 'Search', exact: true }).click()
}

test.describe('two-scope static search', () => {
  test('searches website pages without exposing known answers by default', async ({ page }) => {
    await page.goto('search/')
    await expect(page.locator('#site-search-status')).toContainText('website entries')

    await search(page, 'statistics')

    await expect(page.locator('#site-search-status')).toContainText('results for “statistics” in the website scope')
    const links = page.locator('#site-search-results h2 a')
    await expect(links.filter({ hasText: 'Wildlife statistics' }).first()).toBeVisible()
    await expect(page.locator('#site-search-results')).not.toContainText('visualisation-colour-only-series')
  })

  test('finds a defect identifier only in the reference scope', async ({ page }) => {
    await page.goto('search/')
    await search(page, 'visualisation-colour-only-series', { scope: 'reference' })

    const result = page.locator('#site-search-results h2 a').first()
    await expect(result).toContainText('visualisation-colour-only-series')
    await expect(result).toHaveAttribute('href', /defects\/#defect-visualisation-colour-only-series/)
    await expect(page.locator('#site-search-status')).toContainText('reference scope')
  })

  test('finds journey and step identifiers in the reference scope', async ({ page }) => {
    await page.goto('search/')
    await search(page, 'JRN-001-S01', { scope: 'reference' })
    await expect(page.locator('#site-search-results h2 a').first()).toContainText('JRN-001')
  })

  test('looks up an occurrence fingerprint and an ACT rule in the reference scope', async ({ page, request }) => {
    const registry = await (await request.get('defects/known-defects.json')).json()
    const defect = registry.defects.find((entry) => entry.id === 'visualisation-colour-only-series')

    await page.goto('search/')
    await search(page, defect.fingerprint.displayId, { scope: 'reference' })
    await expect(page.locator('#site-search-results h2 a').first()).toContainText('visualisation-colour-only-series')

    await search(page, '97a4e1', { scope: 'reference' })
    await expect(page.locator('#site-search-status')).toContainText('reference scope')
    expect(await page.locator('#site-search-results li').count()).toBeGreaterThan(0)
  })

  test('reports an empty result without inventing a match', async ({ page }) => {
    await page.goto('search/')
    await search(page, 'zzzz-not-a-real-identifier')
    await expect(page.locator('#site-search-status')).toContainText('No results for')
    await expect(page.locator('#site-search-results li')).toHaveCount(0)
    await expect(page.locator('#site-search-count')).toHaveText('0')
  })

  test('is operable by keyboard and keeps a visible focus indicator', async ({ page }) => {
    await page.goto('search/')
    const input = page.getByRole('searchbox', { name: 'Search terms or identifier' })
    await input.focus()
    await page.keyboard.type('journeys')
    await page.keyboard.press('Enter')
    await expect(page.locator('#site-search-status')).toContainText('website scope')

    const outline = await input.evaluate((element) => getComputedStyle(element).outlineStyle)
    expect(outline).not.toBe('none')
  })

  test('provides a useful static index when JavaScript is disabled', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('search/')

    expect(await page.locator('body').innerText()).toContain('JavaScript is disabled.')
    await page.locator('details summary').click()
    await expect(page.getByRole('link', { name: 'Wildlife statistics' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Known defect catalogue' })).toBeVisible()
    await context.close()
  })

  test('has no WCAG A or AA automated findings and survives forced colours', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    await page.goto('search/')
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible()
    expect(await axeViolations(page)).toEqual([])
  })
})

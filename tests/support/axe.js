import path from 'node:path'

export const AXE_PATH = path.resolve(import.meta.dirname, '../../node_modules/axe-core/axe.min.js')

export async function axeViolations (page) {
  await page.addScriptTag({ path: AXE_PATH })
  return page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
    })
    return result.violations.map((violation) => ({
      id: violation.id,
      targets: violation.nodes.map((node) => node.target)
    }))
  })
}

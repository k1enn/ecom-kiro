import { expect, test } from '@playwright/test'
import seed from '../seed/seed-products.json'

test('home lists every seed product with no console errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('/')
  for (const product of seed.products) {
    await expect(page.getByRole('heading', { name: product.name, exact: true })).toBeVisible()
  }
  // Wait for every photo so a failed image load shows up as a console error.
  await expect
    .poll(() => page.locator('img').evaluateAll((imgs) => imgs.every((img) => (img as HTMLImageElement).complete)))
    .toBe(true)
  expect(errors).toEqual([])
})

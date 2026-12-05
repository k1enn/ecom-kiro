import { expect, test } from '@playwright/test'

test('a customer orders 2 chargers and the owner sees the order', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('/')
  await page.getByRole('link', { name: 'Sạc USB-C 20 W' }).click()
  await page.getByLabel('Quantity').selectOption('2')
  await page.getByRole('button', { name: 'Add to cart' }).click()
  await expect(page.getByRole('link', { name: 'Cart (2)' })).toBeVisible()

  await page.getByRole('link', { name: 'Cart (2)' }).click()
  await page.getByRole('link', { name: 'Checkout' }).click()
  await page.getByLabel('Name').fill('Nguyen Van A')
  await page.getByLabel('Phone').fill('0901234567')
  await page.getByLabel('Email').fill('name@domain.com')
  await page.getByLabel('Address').fill('1 Le Loi, District 1, Ho Chi Minh City')
  await page.getByRole('button', { name: 'Place order' }).click()

  await page.waitForURL(/\/orders\//)
  const code = decodeURIComponent(page.url().split('/orders/')[1])
  await expect(page.getByText(code, { exact: true })).toBeVisible()
  await expect(page.getByText('410.000 ₫', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Cart (0)' })).toBeVisible()

  await page.goto('/admin/orders')
  await expect(page.getByRole('cell', { name: code, exact: true })).toBeVisible()

  await page.goto('/products/d09')
  await expect(page.getByText('Stock: 28', { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

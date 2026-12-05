import { expect, test } from '@playwright/test'

// Placeholder until the store pages exist: the app and API start and talk.
// Lead replaces this with the full place-an-order flow.
test('app starts and reaches the API', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('#root')).toBeVisible()
  const res = await request.get('/api/health')
  expect(await res.json()).toEqual({ ok: true })
})

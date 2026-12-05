import { expect, test } from '@playwright/test'

// Places one order end to end: browse, add to cart, change quantity, check out,
// then check that stock went down and that the order shows in admin.
// Selectors are listed in API_CONTRACT.md ("Frontend: routes và data-testid").

test('a customer places an order end to end', async ({ page, request }) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  // Home shows all 10 sample devices.
  await page.goto('/')
  await expect(page.getByTestId('product-card')).toHaveCount(10)

  // iPad 9 (d07): 5.900.000 ₫, stock 5.
  await page.getByTestId('product-card').filter({ hasText: 'iPad' }).click()
  await expect(page).toHaveURL(/\/products\/d07$/)
  await page.getByTestId('qty-input').fill('2')
  await page.getByTestId('add-to-cart').click()
  await expect(page.getByTestId('cart-count')).toHaveText('2')

  // Change the quantity in the cart; free shipping above 500.000 ₫.
  await page.goto('/cart')
  await expect(page.getByTestId('cart-line')).toHaveCount(1)
  await page.getByTestId('line-qty').fill('3')
  await expect(page.getByTestId('cart-count')).toHaveText('3')
  await expect(page.getByTestId('cart-total')).toContainText('17.700.000')
  await expect(page.getByTestId('cart-shipping')).not.toContainText('30.000')

  // Checkout: an empty form creates no order.
  await page.getByTestId('checkout-link').click()
  await expect(page).toHaveURL(/\/checkout$/)
  await page.getByTestId('place-order').click()
  await expect(page).toHaveURL(/\/checkout$/)
  expect(await (await request.get('/api/orders')).json()).toHaveLength(0)

  await page.locator('input[name="name"]').fill('Nguyễn Văn A')
  await page.locator('input[name="phone"]').fill('0901234567')
  await page.locator('input[name="email"]').fill('a@example.com')
  await page.locator('input[name="address"]').fill('1 Lê Lợi, Quận 1, TP.HCM')
  await page.getByTestId('place-order').click()

  // Confirmation shows the code and total.
  const codeEl = page.getByTestId('order-code')
  await expect(codeEl).toHaveText(/^TO-\d{4}$/)
  const code = (await codeEl.textContent())!.trim()
  await expect(page.getByTestId('order-total')).toContainText('17.700.000')

  // Stock went down from 5 to 2.
  const product = await (await request.get('/api/products/d07')).json()
  expect(product.stock).toBe(2)

  // The order shows in admin.
  await page.goto('/admin/orders')
  await expect(page.getByText(code)).toBeVisible()

  expect(errors).toEqual([])
})

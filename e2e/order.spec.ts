import { test, expect } from '@playwright/test'

// Reset seed data before the suite so stock values are predictable
test.beforeAll(async () => {
  // Hit the seed endpoint or rely on the backend having been seeded
  // d03 has stock=0, d01 has stock=4 in seed data
})

test('place an order end to end', async ({ page }) => {
  // 1. Home page loads with products
  await page.goto('/')
  await expect(page.locator('[data-testid^="product-card-"]')).toHaveCount(10)

  // 2. Click first in-stock product (MacBook Air M1 - d01, stock=4)
  await page.locator('[data-testid="product-card-d01"]').click()
  await expect(page).toHaveURL(/\/products\/d01/)

  // 3. Add to cart button visible (in-stock product)
  await expect(page.locator('[data-testid="add-to-cart-button"]')).toBeVisible()

  // 4. Add to cart
  await page.locator('[data-testid="add-to-cart-button"]').click()

  // 5. Cart count updates
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1')

  // 6. Navigate to cart
  await page.locator('[data-testid="cart-button"]').click()
  await expect(page).toHaveURL('/cart')
  await expect(page.locator('[data-testid^="cart-item-"]')).toHaveCount(1)

  // 7. Proceed to checkout
  await page.locator('[data-testid="checkout-button"]').click()
  await expect(page).toHaveURL('/checkout')

  // 8. Fill checkout form
  await page.locator('[data-testid="checkout-name"]').fill('Nguyen Van Test')
  await page.locator('[data-testid="checkout-phone"]').fill('0901234567')
  await page.locator('[data-testid="checkout-email"]').fill('test@example.com')
  await page.locator('[data-testid="checkout-address"]').fill('123 Test Street, Ho Chi Minh City')

  // 9. Place order
  await page.locator('[data-testid="place-order-button"]').click()

  // 10. Confirmation page shows order code
  await expect(page).toHaveURL('/confirmation')
  const orderCode = page.locator('[data-testid="order-code"]')
  await expect(orderCode).toBeVisible()
  const code = await orderCode.textContent()
  expect(code).toMatch(/^TO-/)

  // 11. Cart is now empty
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText('0')
})

test('sold-out product cannot be added to cart', async ({ page }) => {
  // d03 Dell XPS 13 has stock=0 in seed data
  await page.goto('/products/d03')
  // Add to cart button should NOT be visible
  await expect(page.locator('[data-testid="add-to-cart-button"]')).not.toBeVisible()
  // Page should not have an active quantity picker either
  await expect(page.locator('[data-testid="qty-value"]')).not.toBeVisible()
})

test('checkout validates empty fields', async ({ page }) => {
  // Add an item first so checkout is reachable
  await page.goto('/')
  await page.locator('[data-testid="product-card-d01"]').click()
  await page.locator('[data-testid="add-to-cart-button"]').click()
  await page.locator('[data-testid="cart-button"]').click()
  await page.locator('[data-testid="checkout-button"]').click()

  // Submit empty form
  await page.locator('[data-testid="place-order-button"]').click()

  // Errors shown, URL stays at /checkout
  await expect(page).toHaveURL('/checkout')
  await expect(page.getByText('Name is required')).toBeVisible()
})

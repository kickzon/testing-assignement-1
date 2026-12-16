import { expect, test } from '@playwright/test'

test('shows only albums with the selected listening status', async ({ page }) => {
  await page.goto('/')

  const auroraLines = page.getByRole('link', { name: 'Aurora Lines' })
  const paperSkies = page.getByRole('link', { name: 'Paper Skies' })

  await expect(auroraLines).toBeVisible()
  await expect(paperSkies).toBeVisible()

  const filters = page.getByRole('navigation', { name: 'Filter albums by status' })
  const listening = filters.getByRole('button', { name: 'Listening', exact: true })
  await listening.click()

  await expect(listening).toHaveAttribute('aria-pressed', 'true')
  await expect(auroraLines).toBeVisible()
  await expect(paperSkies).toHaveCount(0)
})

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

test('keeps the selected status filter after a reload', async ({ page }) => {
  await page.goto('/')

  const filters = page.getByRole('navigation', { name: 'Filter albums by status' })
  const listened = filters.getByRole('button', { name: 'Listened', exact: true })
  await listened.click()
  await expect(listened).toHaveAttribute('aria-pressed', 'true')

  await page.reload()

  await expect(listened).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('link', { name: 'Paper Skies' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Aurora Lines' })).toHaveCount(0)
})

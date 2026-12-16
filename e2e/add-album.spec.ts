import { expect, test } from '@playwright/test'

test('adds an album to the collection', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Add album' }).click()

  const title = 'City Lights'
  const artist = 'The Evening Signals'
  await page.getByLabel('Album title').fill(title)
  await page.getByLabel('Artist').fill(artist)
  await page.getByLabel('Genre').fill('Indie')
  await page.getByRole('button', { name: 'Add album' }).click()

  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
  await expect(page.getByText(artist, { exact: true })).toBeVisible()

  await page.getByRole('link', { name: 'Back to albums' }).click()
  await expect(page.getByRole('link', { name: title, exact: true })).toBeVisible()
})

test('requires a title before adding an album', async ({ page }) => {
  await page.goto('/albums/new')

  await page.getByLabel('Artist').fill('The Evening Signals')
  await page.getByLabel('Genre').fill('Indie')
  await page.getByRole('button', { name: 'Add album' }).click()

  const title = page.getByLabel('Album title')
  await expect(title).toBeFocused()
  await expect(title.and(page.locator(':invalid'))).toHaveCount(1)
  await expect(page).toHaveURL('/albums/new')
})

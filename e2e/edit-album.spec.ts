import { expect, test } from '@playwright/test'

test('saves edits to an existing album', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Aurora Lines' }).click()

  const title = page.getByLabel('Album title')
  await expect(title).toBeHidden()
  await page.getByText('Edit album', { exact: true }).click()
  await expect(title).toBeVisible()
  await expect(title).toHaveValue('Aurora Lines')

  await title.fill('Aurora Lines Revisited')
  await page.getByLabel('Artist').fill('Northern Echoes')
  await page.getByLabel('Genre').fill('Electronic')
  await page.getByLabel('Status', { exact: true }).selectOption('Listened')
  await page.getByLabel('Rating').selectOption('5')
  await page.getByLabel('Date listened').fill('2026-01-15')
  await page.getByLabel('Tags').fill('revisited, favourite')
  await page.getByLabel('Notes').fill('Added to my favourites after a second listen.')
  await page.getByRole('button', { name: 'Save changes' }).click()

  const editedTitle = page.getByRole('heading', { name: 'Aurora Lines Revisited' })
  await expect(editedTitle).toBeVisible()
  await page.reload()

  await expect(editedTitle).toBeVisible()
  await expect(page.getByText('Northern Echoes', { exact: true })).toBeVisible()
  await expect(page.getByText('Electronic', { exact: true })).toBeVisible()
  await expect(page.getByText('Listened', { exact: true }).filter({ visible: true })).toBeVisible()
  await expect(page.getByText('5/5', { exact: true }).filter({ visible: true })).toBeVisible()
  await expect(page.getByText('2026-01-15', { exact: true })).toBeVisible()
  await expect(page.getByText('revisited', { exact: true })).toBeVisible()
  await expect(page.getByText('favourite', { exact: true })).toBeVisible()
  await expect(page.getByText('Added to my favourites after a second listen.').filter({ visible: true })).toBeVisible()
})

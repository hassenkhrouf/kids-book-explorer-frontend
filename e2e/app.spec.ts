import { expect, test } from '@playwright/test';

// Each Playwright test gets a fresh browser context, so localStorage starts empty
// and the seeded catalogue is rebuilt on every run.

test('home lists the first page of the catalogue', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Kids Book Explorer' })).toBeVisible();
  await expect(page.locator('.book-card')).toHaveCount(6);
  await expect(page.locator('.book-card').first()).toContainText('The Brave Little Star');
  // The seeded catalogue holds exactly one page, so the pager stays hidden.
  await expect(page.locator('.pagination')).toHaveCount(0);
});

test('search narrows the catalogue and resets pagination', async ({ page }) => {
  await page.goto('/');

  await page.locator('.search-input').fill('star');

  await expect(page.locator('.book-card')).toHaveCount(1);
  await expect(page.locator('.book-card')).toContainText('The Brave Little Star');
  await expect(page.locator('.pagination')).toHaveCount(0);
});

test('search shows an empty state for unknown words', async ({ page }) => {
  await page.goto('/');

  await page.locator('.search-input').fill('zzzz');

  await expect(page.locator('.no-results')).toContainText('No books found');
  await expect(page.locator('.book-card')).toHaveCount(0);
});

test('categories filter the catalogue', async ({ page }) => {
  await page.goto('/categories');

  await page.getByRole('button', { name: 'Fairy Tales' }).click();

  const cards = page.locator('.book-card');
  await expect(cards.first()).toBeVisible();
  for (const card of await cards.all()) {
    await expect(card.locator('.category-badge')).toHaveText('Fairy Tales');
  }
});

test('reader opens a book and moves between pages', async ({ page }) => {
  await page.goto('/');

  await page.locator('.book-card').first().getByRole('link', { name: /Read Story/ }).click();

  await expect(page).toHaveURL(/\/reader\/\d+$/);
  await expect(page.locator('.reader-content h1')).toHaveText('The Brave Little Star');
  await expect(page.locator('.page-counter')).toContainText('Page 1 of');

  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.locator('.page-counter')).toContainText('Page 2 of');

  await page.getByRole('button', { name: 'Previous page' }).click();
  await expect(page.locator('.page-counter')).toContainText('Page 1 of');
});

test('a visitor can add a book that survives a reload', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: /Add New Book/ }).click();

  const form = page.locator('app-add-book-form');
  await form.locator('input[formcontrolname="title"]').fill('The Playwright Dragon');
  await form
    .locator('textarea[formcontrolname="description"]')
    .fill('A dragon who writes end-to-end tests.');
  await form.locator('select[formcontrolname="category"]').selectOption('Adventure');
  await form
    .locator('textarea[formcontrolname="content"]')
    .fill('Once upon a time, a dragon opened a browser.');
  await form.getByRole('button', { name: /Add Book|Save/i }).click();

  // The form closes only after the save resolves, so this also waits for the write.
  await expect(form).toHaveCount(0);

  await page.reload();
  await expect(page.locator('.book-card')).toHaveCount(6);
  await expect(page.locator('.pagination')).toBeVisible();

  await page.locator('.search-input').fill('Playwright Dragon');

  await expect(page.locator('.book-card')).toHaveCount(1);
  await expect(page.locator('.book-card')).toContainText('The Playwright Dragon');
});

test('unknown routes render the not-found page', async ({ page }) => {
  await page.goto('/this/route/does/not/exist');

  await expect(page.locator('app-not-found, .not-found')).toBeVisible();
});

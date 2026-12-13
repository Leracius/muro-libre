import { test, expect } from '@playwright/test';

test('publica, reacciona y conserva el estado después de recargar', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('@ritmo.lento')).toBeVisible();
  const alias = 'lectura';
  await page.getByLabel('Tu alias').fill(alias);
  await page.getByLabel('Tu mensaje').fill('Una publicación de prueba.');
  await page.getByRole('button', { name: 'Publicar' }).click();

  const post = page.getByRole('article').filter({ has: page.getByRole('heading', { name: `@${alias}`, exact: true }) });
  await expect(post.getByText('Una publicación de prueba.')).toBeVisible();
  await post.getByRole('button', { name: 'Me gusta, 0 reacciones' }).click();
  await expect(post.getByRole('button', { name: 'Te gusta, 1 reacción' })).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expect(post.getByRole('button', { name: 'Te gusta, 1 reacción' })).toBeVisible();
});

test('la vista móvil conserva el contenido dentro del ancho disponible', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByLabel('Tu mensaje')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('valida campos y publica con teclado mostrando el texto literalmente', async ({ page }) => {
  await page.goto('/');
  const alias = page.getByLabel('Tu alias');
  const message = page.getByLabel('Tu mensaje');
  await alias.fill('     ');
  await message.fill('Mensaje');
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Completá el alias y el mensaje para publicar.');

  await alias.fill('teclado');
  await message.fill('<b>texto literal</b>');
  await expect(page.locator('#character-count')).toHaveText('20 / 280');
  await message.press('Tab');
  await expect(page.getByRole('button', { name: 'Publicar' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('<b>texto literal</b>', { exact: true })).toBeVisible();
  await expect(page.locator('.post-message b')).toHaveCount(0);
});

test('tolera registros inválidos en el almacenamiento del navegador', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('muro-libre:demo-posts', JSON.stringify([
    null,
    { _id: 'valid', nombre: 'archivo', msg: 'Texto guardado.', createdAt: { invalid: true }, mg: { invalid: true } },
  ])));
  await page.goto('/');
  await expect(page.getByText('Texto guardado.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Me gusta, 0 reacciones' })).toBeVisible();
});

import { test, expect } from '@playwright/test';

const apiUrl = process.env.VITE_API_URL;

test('publica, reacciona y conserva el estado después de recargar', async ({ page }) => {
  await page.goto('/');
  if (apiUrl) {
    await expect(page.getByText('Cargando publicaciones…')).toHaveCount(0);
  } else {
    await expect(page.getByText('@ritmo.lento')).toBeVisible();
    if (process.env.CAPTURE_README === '1') {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: 'docs/muro-libre.png', fullPage: true });
    }
  }

  const alias = apiUrl ? `lectura-${Date.now()}` : 'lectura';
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

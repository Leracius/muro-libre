import { test, expect } from '@playwright/test';

const apiOrigin = 'http://127.0.0.1:4199';
const comment = { _id: '1', nombre: 'lectura', msg: 'Una publicación del servidor.', mg: 0, createdAt: '2025-06-12T15:24:00.000Z' };

test('recupera el feed después de un fallo y pagina sin duplicar entradas', async ({ page }) => {
  let unavailable = true;
  await page.route(`${apiOrigin}/comments?*`, async route => {
    if (unavailable) return route.fulfill({ status: 503, json: { error: 'Servicio ocupado.' } });
    const url = new URL(route.request().url());
    const before = url.searchParams.get('before');
    expect(url.searchParams.get('sort')).toBe('newest');
    if (before) expect(before).toBe('cursor-demo');
    return route.fulfill({ json: before
      ? { comments: [comment, { ...comment, _id: '2', msg: 'Publicación anterior.' }], nextCursor: null }
      : { comments: [comment], nextCursor: 'cursor-demo' },
    });
  });

  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText('Servicio ocupado.');
  unavailable = false;
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(page.getByText(comment.msg)).toBeVisible();
  await page.getByRole('button', { name: 'Cargar más' }).click();
  await expect(page.getByText('Publicación anterior.')).toBeVisible();
  await expect(page.getByText(comment.msg)).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Cargar más' })).toHaveCount(0);
});

test('preserva el borrador al fallar y usa el ID para actualizar una reacción', async ({ page }) => {
  let publishAttempts = 0;
  let reactionAttempts = 0;
  await page.route(`${apiOrigin}/comments?*`, route => route.fulfill({ json: { comments: [], nextCursor: null } }));
  await page.route(`${apiOrigin}/comments`, async route => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toEqual({ nombre: 'lectura', msg: comment.msg });
    if (++publishAttempts === 1) return route.fulfill({ status: 429, json: { error: 'Esperá un minuto.' } });
    return route.fulfill({ status: 201, json: { comment } });
  });
  await page.route(`${apiOrigin}/comments/1/like`, async route => {
    expect(route.request().method()).toBe('PATCH');
    if (++reactionAttempts === 1) return route.fulfill({ status: 503, json: { error: 'Reintentá la reacción.' } });
    return route.fulfill({ json: { comment: { ...comment, mg: 1 } } });
  });

  await page.goto('/');
  await page.getByLabel('Tu alias').fill('lectura');
  await page.getByLabel('Tu mensaje').fill(comment.msg);
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Esperá un minuto.');
  await expect(page.getByLabel('Tu mensaje')).toHaveValue(comment.msg);
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByLabel('Tu mensaje')).toHaveValue('');
  const reaction = page.getByRole('button', { name: 'Me gusta, 0 reacciones' });
  await reaction.click();
  await expect(page.getByRole('alert')).toHaveText('Reintentá la reacción.');
  await reaction.click();
  await expect(page.getByRole('button', { name: 'Te gusta, 1 reacción' })).toHaveAttribute('aria-pressed', 'true');
});

test('maneja respuestas JSON con una estructura inválida', async ({ page }) => {
  await page.route(`${apiOrigin}/comments?*`, route => route.fulfill({ json: { comments: [null], nextCursor: null } }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText('El servidor devolvió un listado inválido.');
  await expect(page.getByRole('button', { name: 'Reintentar' })).toBeVisible();
});

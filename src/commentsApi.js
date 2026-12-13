import { demoComments } from './demoComments';

const baseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
export const isDemo = !baseUrl;
const demoKey = 'muro-libre:demo-posts';

function isComment(value) {
  return value && ['_id', 'nombre', 'msg'].every(key => typeof value[key] === 'string' && value[key].length > 0);
}

function readDemo() {
  try {
    const saved = JSON.parse(localStorage.getItem(demoKey));
    return Array.isArray(saved) ? saved.filter(isComment) : demoComments;
  } catch {
    return demoComments;
  }
}

async function request(path, method = 'GET', body, signal) {
  const timeout = AbortSignal.timeout(10_000);
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      credentials: 'omit',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error('No pudimos conectar con el muro. Probá de nuevo.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const message = typeof data?.error === 'string' ? data.error : 'El muro no está disponible en este momento.';
    throw new Error(message);
  }
  return data;
}

export async function listComments(before, signal) {
  if (isDemo) return { comments: readDemo(), nextCursor: null };
  const query = new URLSearchParams({ sort: 'newest' });
  if (before) query.set('before', before);
  const { comments, nextCursor } = await request(`/comments?${query}`, undefined, undefined, signal);
  if (!Array.isArray(comments) || !comments.every(isComment) || (nextCursor != null && typeof nextCursor !== 'string')) {
    throw new Error('El servidor devolvió un listado inválido.');
  }
  return { comments, nextCursor: nextCursor ?? null };
}

export async function publishComment(nombre, msg) {
  if (isDemo) {
    const comment = { _id: crypto.randomUUID(), nombre, msg, mg: 0, createdAt: new Date().toISOString() };
    localStorage.setItem(demoKey, JSON.stringify([comment, ...readDemo()]));
    return comment;
  }
  const { comment } = await request('/comments', 'POST', { nombre, msg });
  if (!isComment(comment)) throw new Error('El servidor devolvió una publicación inválida.');
  return comment;
}

export async function likeComment(id) {
  if (isDemo) {
    const comments = readDemo();
    const original = comments.find(comment => comment._id === id);
    if (!original) throw new Error('Publicación no encontrada.');
    const comment = { ...original, mg: Number(original.mg || 0) + 1 };
    localStorage.setItem(demoKey, JSON.stringify(comments.map(item => item._id === id ? comment : item)));
    return comment;
  }
  const { comment } = await request(`/comments/${encodeURIComponent(id)}/like`, 'PATCH');
  if (!isComment(comment) || comment._id !== id) throw new Error('El servidor devolvió una reacción inválida.');
  return comment;
}

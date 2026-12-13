import { demoComments } from './demoComments';

const baseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
export const isDemo = !baseUrl;

const demoKey = 'muro-libre:demo-posts';

function readDemo() {
  try {
    const saved = JSON.parse(localStorage.getItem(demoKey));
    return Array.isArray(saved) ? saved : demoComments;
  } catch {
    return demoComments;
  }
}

async function request(path, method = 'GET', body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || 'El muro no está disponible en este momento.');
  }
  return data;
}

export async function listComments(before) {
  if (isDemo) return { comments: readDemo(), nextCursor: null };
  const query = new URLSearchParams({ sort: 'newest' });
  if (before) query.set('before', before);
  return request(`/comments?${query}`);
}

export async function publishComment(nombre, msg) {
  if (isDemo) {
    const comment = { _id: crypto.randomUUID(), nombre, msg, mg: 0, createdAt: new Date().toISOString() };
    localStorage.setItem(demoKey, JSON.stringify([comment, ...readDemo()]));
    return comment;
  }
  const { comment } = await request('/comments', 'POST', { nombre, msg });
  return comment;
}

export async function likeComment(id) {
  if (isDemo) {
    const comments = readDemo();
    const original = comments.find(comment => comment._id === id);
    if (!original) throw new Error('Publicación no encontrada.');
    const comment = { ...original, mg: original.mg + 1 };
    localStorage.setItem(demoKey, JSON.stringify(comments.map(item => item._id === id ? comment : item)));
    return comment;
  }
  const { comment } = await request(`/comments/${encodeURIComponent(id)}/like`, 'PATCH');
  return comment;
}

import { useState } from 'react';
import { likeComment, isDemo } from '../../commentsApi';

const formatDate = new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', timeStyle: 'short' });
const likesKey = isDemo ? 'muro-libre:demo-likes' : 'muro-libre:likes';

function readLikes() {
  try {
    const saved = JSON.parse(localStorage.getItem(likesKey));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function Card({ comment, onReaction }) {
  const { _id, nombre, msg, createdAt } = comment;
  const mg = Number.isSafeInteger(comment.mg) && comment.mg >= 0 ? comment.mg : 0;
  const date = typeof createdAt === 'string' ? new Date(createdAt) : null;
  const reactionCount = mg === 1 ? "1 reacción" : `${mg} reacciones`;
  const [liked, setLiked] = useState(() => readLikes().includes(_id));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function react() {
    if (liked || sending) return;
    setSending(true);
    setError('');

    try {
      onReaction(await likeComment(_id));
      setLiked(true);
      try {
        localStorage.setItem(likesKey, JSON.stringify([...new Set([_id, ...readLikes()])].slice(0, 500)));
      } catch {
        // The reaction still succeeded when browser storage is unavailable.
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <article className="post panel">
      <div className="post-header">
        <h3>@{nombre}</h3>
        {date && Number.isFinite(date.getTime()) && <time dateTime={createdAt}>{formatDate.format(date)}</time>}
      </div>
      <p className="post-message">{msg}</p>
      <button type="button" className="reaction" aria-pressed={liked}
        aria-label={liked ? `Te gusta, ${reactionCount}` : `Me gusta, ${reactionCount}`}
        aria-disabled={liked || sending} onClick={react}>
        <span aria-hidden="true">{liked ? '♥' : '♡'}</span> {mg}
      </button>
      {error && <p className="feedback" role="alert">{error}</p>}
    </article>
  );
}

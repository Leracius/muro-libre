import { useCallback, useEffect, useState } from 'react';
import Input from '../Input/Input';
import Card from '../Card/Card';
import { isDemo, listComments } from '../../commentsApi';

const repo = 'https://github.com/Leracius/muro-libre';

export default function Layout() {
  const [comments, setComments] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');

  const load = useCallback(async (before, signal) => {
    setLoading(true);
    setError('');
    try {
      const page = await listComments(before, signal);
      if (signal?.aborted) return;
      setComments(current => {
        const existing = new Set(current.map(comment => comment._id));
        return [...current, ...page.comments.filter(comment => !existing.has(comment._id))];
      });
      setCursor(page.nextCursor);
    } catch (error) {
      if (!signal?.aborted) setError(error.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(undefined, controller.signal);
    return () => controller.abort();
  }, [load]);

  function addComment(comment) {
    setComments(current => [comment, ...current.filter(item => item._id !== comment._id)]);
    setAnnouncement('Tu publicación ya está en el muro.');
  }

  function updateComment(comment) {
    setComments(current => current.map(item => item._id === comment._id ? comment : item));
  }

  return (
    <>
      <header className="site-header">
        <div className="site-frame header-content">
          <a className="wordmark" href="#" aria-label="Muro Libre, inicio"><span aria-hidden="true">✳</span> Muro Libre</a>
          <a className="code-link" href={repo}>Ver código <span aria-hidden="true">↗</span></a>
        </div>
      </header>
      <main className="site-frame">
        <section className="hero panel" aria-labelledby="title">
          <div className="hero-copy">
            <h1 id="title">MURO<br />LIBRE<span>.</span></h1>
            <p>Publicá con un alias. Leé lo que deja el resto.</p>
          </div>
          <span className="hero-mark" aria-hidden="true">✳</span>
        </section>
        {isDemo && <p className="demo-note">Demo local · Las publicaciones y reacciones se guardan en este navegador.</p>}
        <div className="board">
          <Input onPublish={addComment} />
          <section className="feed" aria-labelledby="feed-title">
            <h2 id="feed-title">Últimas publicaciones</h2>
            <p className="visually-hidden" role="status">{announcement}</p>
            {comments.map(comment => <Card key={comment._id} comment={comment} onReaction={updateComment} />)}
            {loading && <p role="status">Cargando publicaciones…</p>}
            {error && <p className="feedback" role="alert">{error}</p>}
            {!loading && !comments.length && !error && <p className="panel empty">Este muro está en blanco. Escribí la primera publicación.</p>}
            {!loading && (cursor || error) && (
              <button className="load-more" type="button" onClick={() => load(cursor)}>
                {error ? 'Reintentar' : 'Cargar más'}
              </button>
            )}
          </section>
        </div>
      </main>
      <footer className="site-frame site-footer">
        <a href={`${repo}#ejecutar-la-versión-full-stack`}>API del proyecto ↗</a>
      </footer>
    </>
  );
}

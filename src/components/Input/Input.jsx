import { useState } from 'react';
import { publishComment } from '../../commentsApi';

export default function Input({ onPublish }) {
  const [alias, setAlias] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (sending) return;

    const nombre = alias.trim();
    const msg = message.trim();
    if (!nombre || !msg) {
      setError('Completá el alias y el mensaje para publicar.');
      return;
    }

    setSending(true);
    setError('');
    try {
      onPublish(await publishComment(nombre, msg));
      setAlias('');
      setMessage('');
    } catch (error) {
      setError(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="composer panel" onSubmit={submit}>
      <h2>Dejá tu huella</h2>
      <label htmlFor="alias">Tu alias</label>
      <input id="alias" name="alias" value={alias} onChange={event => setAlias(event.target.value)}
        placeholder="Ej. papel.picado" maxLength={32} required disabled={sending} />
      <label htmlFor="message">Tu mensaje</label>
      <textarea id="message" name="message" value={message} onChange={event => setMessage(event.target.value)}
        placeholder="¿Qué querés decir hoy?" maxLength={280} required disabled={sending}
        aria-describedby="character-count" rows={4} />
      <div id="character-count" className="character-count">{message.length} / 280</div>
      {error && <p className="feedback" role="alert">{error}</p>}
      <button className="publish" type="submit" disabled={sending}>
        {sending ? 'Publicando…' : 'Publicar'} <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}

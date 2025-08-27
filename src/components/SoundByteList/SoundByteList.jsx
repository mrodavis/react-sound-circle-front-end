// src/components/SoundByteList/SoundByteList.jsx
import { useEffect, useState } from 'react';
import styles from './SoundByteList.module.css';
import { api } from '../../services/api';

export default function SoundByteList({ soundBytes: initialItems }) {
  // If parent passes items, we render them. Otherwise we fetch our own.
  const [items, setItems] = useState(Array.isArray(initialItems) ? initialItems : []);
  const [loading, setLoading] = useState(!Array.isArray(initialItems));
  const [error, setError] = useState('');

  useEffect(() => {
    if (Array.isArray(initialItems)) {
      setItems(initialItems);
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const data = await api.listSoundBytes(); // protected route (needs token)
        const arr = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        setItems(arr);
      } catch (e) {
        setError(e.message || 'Failed to load SoundBytes');
      } finally {
        setLoading(false);
      }
    })();
  }, [initialItems]);

  if (loading) {
    return (
      <main className={styles.container}>
        <p>Loading…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.container}>
        <p className={styles.error}>{error}</p>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className={styles.container}>
        <p>No SoundBytes found.</p>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      {items.map((s, idx) => (
        <article key={s._id || idx} className={styles.article}>
          <header className={styles.header}>
            <h2 className={styles.title}>
              {s.title || s.artist
                ? `${s.artist || ''}${s.artist && s.title ? ' — ' : ''}${s.title || ''}`
                : 'SoundByte'}
            </h2>
            {s.createdAt && (
              <time className={styles.time} dateTime={s.createdAt}>
                {new Date(s.createdAt).toLocaleString()}
              </time>
            )}
          </header>

          {s.coverArtUrl && (
            <img
              className={styles.cover}
              src={s.coverArtUrl}
              alt={`${s.title || 'Track'} cover`}
              loading="lazy"
            />
          )}

          <p className={styles.caption}>{s.caption || 'No caption provided.'}</p>
        </article>
      ))}
    </main>
  );
}
